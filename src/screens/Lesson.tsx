/* Trap lessons: the rule, a worked example as true or false reveals, then three short drills.
   Spec: docs/design/screen-spec.md section 14 (trap lessons). */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../app/context';
import { Button, Empty, Icon, IconButton, Meter } from '../components/ui';
import { OptionList, Stem } from '../components/Question';
import { LESSONS } from '../lib/examiner';
import { patternSet } from '../lib/model';
import { parseWalkStep } from './playerLogic';
import '../styles/player.css';

export function LessonPlayer({ lesson }: { lesson: string }) {
  const ctx = useApp();
  const def = LESSONS.find((l) => l.id === lesson);
  const example = def?.exampleQid ? ctx.catalog.byId[def.exampleQid] : undefined;
  const steps = useMemo(() => (def?.walkthrough ?? []).map(parseWalkStep), [def]);
  const drills = useMemo(() => (def?.pattern ? patternSet(ctx.catalog, ctx.state.answers, def.pattern, 3).filter((q) => q.id !== def.exampleQid) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [def]);
  const skipOffered = useMemo(() => ctx.state.events.some((e) => e.verb === 'completed' && e.object === 'lesson:' + lesson), [ctx.state.events, lesson]);
  const aced = useMemo(() => {
    const first = ctx.state.events.find((e) => e.verb === 'completed' && e.object === 'lesson:' + lesson);
    return first?.result?.drillCorrect === 3;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // stages: 0 rule, 1 example (if any), then one per drill
  const stageList = useMemo(() => ['rule', ...(example && steps.length ? ['example'] : []), ...drills.map((_, i) => 'drill' + i)], [example, steps.length, drills]);
  const [stage, setStage] = useState(0);
  const [revealed, setRevealed] = useState<Record<number, { guess: boolean | null }>>({});
  const [drillPick, setDrillPick] = useState<Record<number, number>>({});
  const opened = useRef(false);

  useEffect(() => {
    if (opened.current || !def) return;
    opened.current = true;
    ctx.track('opened', 'lesson:' + lesson, { trap: lesson });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!def) {
    return <div className="pl pl-center"><Empty title="Lesson not found" text="This lesson is not available." action={<Button onClick={() => ctx.close()}>Go back</Button>} /></div>;
  }

  const name = stageList[stage];
  const last = stage === stageList.length - 1;
  const drillIndex = name.startsWith('drill') ? Number(name.slice(5)) : -1;
  const drillCorrect = drills.filter((q, i) => drillPick[i] === q.answer).length;
  const firstDrill = stageList.findIndex((s) => s.startsWith('drill'));

  const exampleDone = steps.every((_, i) => revealed[i] !== undefined);
  const canNext = name === 'example' ? exampleDone : drillIndex >= 0 ? drillPick[drillIndex] !== undefined : true;

  const finish = () => {
    ctx.update((s) => (s.lessonsDone.includes(lesson) ? s : { ...s, lessonsDone: [...s.lessonsDone, lesson] }));
    ctx.track('completed', 'lesson:' + lesson, { trap: lesson, drillCorrect });
    ctx.toast('Lesson done.');
    ctx.close();
  };
  const next = () => (last ? finish() : setStage(stage + 1));

  return (
    <div className="pl">
      <header className="pl-top">
        <IconButton icon="close" label="Close lesson" onClick={() => ctx.close()} />
        <div className="pl-prog"><Meter value={(stage + 1) / stageList.length} label="Lesson progress" /><span className="pl-count">{stage + 1} of {stageList.length}</span></div>
        <div className="pl-right" />
      </header>
      <div className="pl-scroll">
        <div className="pl-body pl-body-single">
          <div className="pl-q">
            {name === 'rule' && (
              <>
                <h1 className="rs-verdict serif">{def.title}</h1>
                <p className="q-stem">{def.hook}</p>
                <ul className="ls-points">{def.points.map((p) => <li key={p}>{p}</li>)}</ul>
                {skipOffered && aced && firstDrill > 0 && <Button variant="secondary" onClick={() => setStage(firstDrill)}>You already spot this one. Skip to drills</Button>}
              </>
            )}
            {name === 'example' && example && (
              <>
                <h1 className="rs-verdict serif">Worked example</h1>
                <Stem q={example} />
                <p className="muted">Judge each step before it is revealed.</p>
                <ol className="ls-steps">
                  {steps.map((st, i) => {
                    const shown = revealed[i];
                    const open = i === 0 || revealed[i - 1] !== undefined;
                    if (!open) return null;
                    const verdictWord = st.verdict === null ? null : st.verdict ? 'True' : 'False';
                    return (
                      <li key={i} className={`ls-step ${shown ? 'done' : ''}`}>
                        <p className={`ls-text ${shown && st.verdict === false ? 'struck' : ''}`}>{st.text}</p>
                        {!shown && st.verdict !== null && (
                          <div className="ls-tf" role="group" aria-label="Is this true or false?">
                            <Button variant="secondary" size="lg" onClick={() => setRevealed({ ...revealed, [i]: { guess: true } })}>True</Button>
                            <Button variant="secondary" size="lg" onClick={() => setRevealed({ ...revealed, [i]: { guess: false } })}>False</Button>
                          </div>
                        )}
                        {!shown && st.verdict === null && <Button variant="secondary" onClick={() => setRevealed({ ...revealed, [i]: { guess: null } })}>Show the next step</Button>}
                        {shown && verdictWord && (
                          <p className={`ls-reveal ${st.verdict ? 'good' : 'bad'}`} role="status">
                            <Icon name={st.verdict ? 'check' : 'cross'} size={18} />
                            {shown.guess === null ? '' : shown.guess === st.verdict ? 'You got it. ' : 'Not quite. '}It is {verdictWord.toLowerCase()}.{st.after ? ' ' + st.after : ''}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </>
            )}
            {drillIndex >= 0 && drills[drillIndex] && (() => {
              const q = drills[drillIndex];
              const pick = drillPick[drillIndex];
              const done = pick !== undefined;
              return (
                <>
                  <p className="pl-count">Drill {drillIndex + 1} of {drills.length}</p>
                  <Stem q={q} />
                  <OptionList q={q} chosen={pick ?? null} eliminated={[]} revealed={done} noRule onChoose={(i) => !done && setDrillPick({ ...drillPick, [drillIndex]: i })} />
                  {done && <p className="pl-line" role="status">{pick === q.answer ? 'Correct. ' : 'Not quite. '}{q.options[q.answer].why}</p>}
                </>
              );
            })()}
          </div>
        </div>
      </div>
      <footer className="pl-bar">
        <Button className="pl-primary" size="lg" block disabled={!canNext} onClick={next}>{last ? 'Finish lesson' : 'Next'}</Button>
      </footer>
    </div>
  );
}
