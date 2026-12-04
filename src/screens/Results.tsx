/* End screens for the question player: session complete, check or checkpoint result, mock result,
   revise summary and the mistakes review. Spec: docs/design/screen-spec.md sections 8 to 11. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useApp, type AppCtx, type SessionSpec } from '../app/context';
import { Button, Icon, IconButton, Meter, RangeBar, Ring, Row, Sheet, useCountUp } from '../components/ui';
import { KeyFact, Ladder, OptionList, ReasonList, Stem, TrapTag } from '../components/Question';
import { expectedNetMarks, onWrongAnswer } from '../lib/model';
import { cutoffLine } from '../content/examFacts';
import type { Change, OverallReadiness } from '../lib/readiness';
import type { Answer, Card, Question, SessionGains } from '../lib/types';
import {
  bandName, guessInsight, guessSentence, lostMarks, marksLine, mockTally, netMarks, rangeText, reviseTally, signedMarks, timeInsight, weakestSections, MARK_RIGHT
} from './playerLogic';

export interface EndData {
  spec: SessionSpec;
  qids: string[];
  items: Question[];
  answers: Answer[];
  outcome: 'finished' | 'left_early';
  durationMs: number;
  gains: SessionGains;
  before: OverallReadiness;
  after: OverallReadiness;
  change: Change | null;
  cardsBefore: Record<string, Card>;
  cardsAfter: Record<string, Card>;
  firstEver: boolean;
  fairCount: number;
  timeUp: boolean;
  flagged: number;
  allowedMs: number;
}

interface EndProps {
  data: EndData;
  restart: (s: SessionSpec) => void;
  onDone: () => void;
  onReview: (all: boolean) => void;
}

/* ---------- small helpers ---------- */

function reducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** A number that counts up over 400 ms, or simply shows its final value when motion is reduced. */
function useShown(target: number): number {
  const v = useCountUp(target, 400);
  return reducedMotion() ? target : v;
}

const trim = (n: number, d = 2) => String(parseFloat(n.toFixed(d)));

function sectionName(ctx: AppCtx, subject: string, section: string): string {
  return ctx.catalog.subjects.find((s) => s.id === subject)?.bank?.sections.find((x) => x.id === section)?.name ?? section;
}

function subjectName(ctx: AppCtx, id?: string): string {
  return ctx.catalog.subjects.find((s) => s.id === id)?.name ?? 'this subject';
}

/** Five questions from one section: unseen first, then ones the student got wrong. */
function sectionSpec(ctx: AppCtx, subject: string, section: string, answers: Answer[]): SessionSpec {
  const last: Record<string, Answer> = {};
  for (const a of answers) last[a.qid] = a;
  const rank = (q: Question) => (!last[q.id] ? 0 : last[q.id].correct ? 2 : 1);
  const pool = ctx.catalog.questions.filter((q) => q.subject === subject && q.section === section).sort((a, b) => rank(a) - rank(b) || Math.random() - 0.5);
  const name = sectionName(ctx, subject, section);
  return pool.length
    ? { kind: 'topic', mode: 'practice', title: name, subject, qids: pool.slice(0, 5).map((q) => q.id) }
    : { kind: 'quick', mode: 'practice', title: 'Quick 5', subject };
}

function Shell({ title, onClose, children, bar }: { title?: string; onClose: () => void; children: ReactNode; bar?: ReactNode }) {
  return (
    <div className="pl rs">
      <header className="pl-top">
        <IconButton icon="close" label="Close" onClick={onClose} />
        <div className="pl-prog"><span className="pl-title">{title}</span></div>
        <div className="pl-right" />
      </header>
      <div className="pl-scroll"><div className="rs-body">{children}</div></div>
      {bar && <footer className="pl-bar rs-bar">{bar}</footer>}
    </div>
  );
}

function Stagger({ children }: { children: ReactNode[] }) {
  return <>{children.filter(Boolean).map((c, i) => <div className="rs-in" style={{ animationDelay: `${i * 40}ms` }} key={i}>{c}</div>)}</>;
}

const WELLBEING = (
  <p className="rs-care">Feeling stressed about your preparation? <a href="tel:14416">Tele-MANAS, 14416</a>, is free and open every day.</p>
);

/* ---------- entry ---------- */

export function EndScreen(props: EndProps) {
  const { spec } = props.data;
  const ctx = useApp();
  const kind = spec.mode === 'mock' ? 'mock' : spec.kind === 'check' || spec.kind === 'checkpoint' ? spec.kind : spec.mode === 'revise' ? 'revise' : 'session';
  const once = useRef(false);
  useEffect(() => {
    if (once.current) return;
    once.current = true;
    const d = props.data;
    ctx.track('viewed', 'result', { kind, band: d.after.band, ready: d.after.ready });
    if (kind === 'check' || kind === 'checkpoint' || kind === 'mock') ctx.track('viewed', 'readiness', { where: 'result', band: d.after.band, ready: d.after.ready, n: d.fairCount, rangeWidth: Math.round((d.after.high - d.after.low) * 100) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (kind === 'mock') return <MockResultScreen {...props} />;
  if (kind === 'check' || kind === 'checkpoint') return <CheckResultScreen {...props} />;
  if (kind === 'revise') return <ReviseSummary {...props} />;
  return <SessionComplete {...props} />;
}

function nextAction(ctx: AppCtx, screen: string, kind: string) {
  ctx.track('opened', 'next_action', { screen, kind });
}

function goTab(ctx: AppCtx, tab: 'progress' | 'revise') {
  ctx.close();
  ctx.setTab(tab);
}

/* ---------- 8. Session complete ---------- */

function SessionComplete({ data, restart, onDone }: EndProps) {
  const ctx = useApp();
  const { answers, gains } = data;
  const right = answers.filter((a) => a.chosen !== null && a.correct).length;
  const attempted = answers.filter((a) => a.chosen !== null).length;
  const wrongIds = answers.filter((a) => a.chosen !== null && !a.correct).map((a) => a.qid);
  const shownRight = Math.round(useShown(right));
  const net = netMarks(answers);
  const weakest = weakestSections(answers, ctx.catalog.byId, 1)[0];
  const showNet = attempted > 0;

  const more = () => {
    nextAction(ctx, 'session_complete', 'practice_more');
    restart(weakest ? sectionSpec(ctx, weakest.subject, weakest.section, ctx.state.answers) : { kind: 'quick', mode: 'practice', title: 'Quick 5', subject: data.spec.subject });
  };
  const mistakes = () => {
    nextAction(ctx, 'session_complete', 'review_mistakes');
    restart({ kind: 'revise', mode: 'revise', title: "Today's mistakes", qids: wrongIds });
  };

  return (
    <Shell title="Session complete" onClose={onDone} bar={<Button size="lg" block className="pl-primary" onClick={onDone}>Done</Button>}>
      <div className="rs-lead">
        <p className="hero-number" aria-label={`${right} of ${answers.length} right`}>{shownRight} <small>of {answers.length} right</small></p>
        {showNet && <p className="rs-sub">Net marks {signedMarks(net)} of {answers.length * MARK_RIGHT}</p>}
        {data.outcome === 'left_early' && <p className="rs-sub">Ended early. {answers.length} {answers.length === 1 ? 'answer' : 'answers'} saved.</p>}
      </div>
      <div className="stack">
        <Stagger>
          {gains.newWeakSpots > 0 ? (
            <div className="rs-note"><Icon name="bookmark" size={20} /><span>{gains.newWeakSpots} weak {gains.newWeakSpots === 1 ? 'spot' : 'spots'} saved. First review tomorrow.</span></div>
          ) : null}
          {gains.topicsNowStrong.length > 0 ? (
            <div className="rs-note rs-note-good"><Icon name="check" size={20} /><span>Strong now: {gains.topicsNowStrong.join(', ')}. This needs 3 or more different questions answered well.</span></div>
          ) : null}
          {!data.after.ready ? (
            <p className="rs-quiet">Your range appears after about 25 answers. You are at {Math.min(data.fairCount, 25)}.</p>
          ) : null}
        </Stagger>
      </div>
      <div className="rs-actions">
        <Button variant="secondary" size="lg" block onClick={more}>Practise 5 more</Button>
        {wrongIds.length > 0 && <Button variant="ghost" block onClick={mistakes}>Review today's mistakes</Button>}
      </div>
    </Shell>
  );
}

/* ---------- 11.2 Revise summary ---------- */

function ReviseSummary({ data, restart, onDone }: EndProps) {
  const ctx = useApp();
  const t = reviseTally(data.answers, data.cardsBefore, data.cardsAfter);
  const shown = Math.round(useShown(t.recalled));
  const more = () => {
    nextAction(ctx, 'revise_summary', 'practice_new');
    restart({ kind: 'quick', mode: 'practice', title: 'Quick 5', subject: data.spec.subject });
  };
  return (
    <Shell title="Revise" onClose={onDone} bar={<Button size="lg" block className="pl-primary" onClick={onDone}>Done</Button>}>
      <div className="rs-lead">
        <p className="hero-number">{shown} <small>of {t.total} recalled</small></p>
        <p className="rs-sub">
          {t.backTomorrow > 0 ? `${t.backTomorrow} back tomorrow.` : 'None need an early return.'}
          {t.mastered > 0 ? ` ${t.mastered} mastered.` : ''}
        </p>
        {data.outcome === 'left_early' && <p className="rs-sub">Ended early. {data.answers.length} saved.</p>}
      </div>
      <ul className="rs-cards">
        {data.items.filter((q) => data.answers.some((a) => a.qid === q.id)).map((q) => {
          const a = data.answers.find((x) => x.qid === q.id)!;
          const c = data.cardsAfter[q.id];
          const ok = a.chosen !== null && a.correct;
          return (
            <li key={q.id} className="rs-card">
              <span className={`rs-card-mark ${ok ? 'good' : 'bad'}`}><Icon name={ok ? 'check' : 'cross'} size={16} />{a.chosen === null ? 'Skipped' : ok ? 'Recalled' : 'Not yet'}</span>
              <span className="rs-card-text">{q.card}</span>
              {c && <Ladder step={c.step} graduated={c.graduated} compact />}
            </li>
          );
        })}
      </ul>
      <div className="rs-actions">
        <Button variant="secondary" size="lg" block onClick={more}>Practise 5 new questions</Button>
      </div>
    </Shell>
  );
}

/* ---------- 9. Check or checkpoint result ---------- */

function CheckResultScreen({ data, restart, onDone }: EndProps) {
  const ctx = useApp();
  const { answers, after, change, spec } = data;
  const total = answers.length;
  const right = answers.filter((a) => a.chosen !== null && a.correct).length;
  const attempted = answers.filter((a) => a.chosen !== null);
  const skipped = total - attempted.length;
  const net = netMarks(answers);
  const subj = spec.kind === 'check' ? subjectName(ctx, spec.subject) : null;
  const weak = weakestSections(answers, ctx.catalog.byId, 2);
  const confidentMistakes = attempted.filter((a) => !a.correct && a.confidence === 'sure').length;
  const guess = guessInsight(answers);
  const [open, setOpen] = useState(false);
  const shownRight = Math.round(useShown(right));
  const shownNet = useShown(net);
  const allSkipped = total > 0 && attempted.length === 0;
  const everythingRight = attempted.length > 0 && right === total;
  const fell = !!change && change.delta < 0;
  const showCare = after.band === 'building' || fell;
  const topWeak = weak[0];

  let verdict: string;
  if (allSkipped) verdict = `You skipped all ${total}. That is fine. A check works best when you try.`;
  else if (after.ready && after.band) verdict = `${bandName(after.band)}. Your range is ${rangeText(after.low, after.high)}.`;
  else verdict = subj ? `You got ${shownRight} of ${total} in ${subj}.` : `You got ${shownRight} of ${total}.`;

  const primary = allSkipped
    ? { label: 'Try the check again', run: () => restart(spec) }
    : everythingRight || !topWeak
      ? { label: 'Keep going: Quick 5', run: () => restart({ kind: 'quick', mode: 'practice', title: 'Quick 5', subject: spec.subject }) }
      : { label: `Fix ${sectionName(ctx, topWeak.subject, topWeak.section)} now, 5 questions`, run: () => restart(sectionSpec(ctx, topWeak.subject, topWeak.section, ctx.state.answers)) };

  return (
    <Shell title={spec.kind === 'checkpoint' ? 'Checkpoint result' : 'Check result'} onClose={onDone}
      bar={<Button size="lg" block className="pl-primary" onClick={() => { nextAction(ctx, 'result', spec.kind); primary.run(); }}>{primary.label}</Button>}>
      <div className="rs-lead">
        <h1 className="rs-verdict serif">{verdict}</h1>
        {!allSkipped && (
          <p className="rs-sub">
            {after.ready ? `You got ${shownRight} of ${total}. ` : ''}Net marks {trim(shownNet)} of {total * MARK_RIGHT}.
          </p>
        )}
        {data.outcome === 'left_early' && <p className="rs-sub">Ended early. {total} {total === 1 ? 'answer' : 'answers'} saved.</p>}
      </div>

      {after.ready && !allSkipped && (
        <div className="rs-block">
          <RangeBar estimate={after.estimate} low={after.low} high={after.high} />
          <p className="rs-sub">Based on {data.fairCount} answers.</p>
          {after.straddle && <p className="rs-sub">Your range crosses the line between {bandName(after.straddle[0])} and {bandName(after.straddle[1])}.</p>}
          <p className="rs-sub">{marksLine(after.low, after.high, expectedNetMarks)} {cutoffLine()}</p>
        </div>
      )}

      {!after.ready && !allSkipped && (
        <div className="rs-block rs-ringrow">
          <Ring value={Math.min(1, data.fairCount / 25)} size={56} stroke={6}>{Math.min(data.fairCount, 25)}</Ring>
          <div>
            <p className="rs-strong">Your range appears after about 25 answers. You are at {data.fairCount}.</p>
            {right * 2 < total && <p className="rs-sub">A first check shows where to begin, not how you will do.</p>}
          </div>
        </div>
      )}

      {spec.kind === 'checkpoint' && change && (
        <p className="rs-block rs-strong">
          {change.real && change.delta > 0 ? 'Your range has moved up since your last checkpoint. This is larger than normal variation.'
            : change.real && change.delta < 0 ? 'Your range is lower this time. Here is the first step to recover it.'
            : 'No real change yet. Small moves between checkpoints are normal. We call a change real only when it is larger than ordinary variation.'}
        </p>
      )}

      {weak.length > 0 && (
        <section className="rs-sec">
          <h2>Your two weakest sections</h2>
          <div className="list">
            {weak.map((w) => (
              <Row key={w.subject + w.section} title={sectionName(ctx, w.subject, w.section)} sub={subjectName(ctx, w.subject)} value={`${w.right} of ${w.total} right`}
                onClick={() => { nextAction(ctx, 'result', 'section'); restart(sectionSpec(ctx, w.subject, w.section, ctx.state.answers)); }} />
            ))}
          </div>
        </section>
      )}

      {!allSkipped && (
        <section className="rs-sec">
          <h2>What to notice</h2>
          <div className="list">
            <Row title={`Confident mistakes: ${confidentMistakes}`} sub={confidentMistakes ? 'Wrong while marked Sure. They come back first in Revise.' : 'None. Your Sure answers held up.'} onClick={confidentMistakes ? () => goTab(ctx, 'revise') : undefined} />
            <Row title={`Skipped: ${skipped}`} sub="Skipped questions are not counted as wrong." />
            {guess && <Row title={`Guess answers right: ${guess.right} of ${guess.n}`} sub="Break-even is 1 in 4." />}
          </div>
        </section>
      )}

      <section className="rs-sec">
        <button type="button" className="pl-exp-btn rs-exp" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span>Review all {total} answers</span><Icon name="chevron" size={18} className={open ? 'pl-rot' : ''} />
        </button>
        {open && <AnswerList data={data} />}
        <div className="rs-links">
          <Button variant="ghost" onClick={() => goTab(ctx, 'progress')}>See my progress</Button>
        </div>
      </section>

      {showCare && WELLBEING}
    </Shell>
  );
}

function AnswerList({ data }: { data: EndData }) {
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <ul className="rs-answers">
      {data.items.map((q, i) => {
        const a = data.answers.find((x) => x.qid === q.id);
        const state = !a || a.chosen === null ? 'skipped' : a.correct ? 'right' : 'wrong';
        const isOpen = openId === q.id;
        return (
          <li key={q.id}>
            <button type="button" className="rs-ans-btn" aria-expanded={isOpen} onClick={() => setOpenId(isOpen ? null : q.id)}>
              <span className={`rs-ans-mark ${state}`}>
                <Icon name={state === 'right' ? 'check' : state === 'wrong' ? 'cross' : 'strike'} size={16} />
                {state === 'right' ? 'Right' : state === 'wrong' ? 'Wrong' : 'Skipped'}
              </span>
              <span className="rs-ans-stem">{i + 1}. {q.stem}</span>
            </button>
            {isOpen && (
              <div className="rs-ans-detail">
                <p className="q-stem">{q.stem}</p>
                <ReasonList q={q} chosen={a?.chosen ?? null} />
                <KeyFact q={q} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- 10. Mock result ---------- */

type Insight = 'lost' | 'guess' | 'time' | null;

function MockResultScreen({ data, restart, onDone, onReview }: EndProps) {
  const ctx = useApp();
  const { answers, after } = data;
  const t = mockTally(answers);
  const shownNet = useShown(t.net);
  const mistakes = t.wrong + t.skipped;
  const answered = t.correct + t.wrong;
  const guess = guessInsight(answers);
  const lost = lostMarks(answers, ctx.catalog.byId, 2);
  const time = timeInsight(answers, ctx.catalog.byId);
  const [sheet, setSheet] = useState<Insight>(null);
  const weak = weakestSections(answers, ctx.catalog.byId, 1)[0];
  const usedMin = Math.round(data.durationMs / 60000);
  const allowedMin = Math.round(data.allowedMs / 60000);
  const care = t.net < 0.4 * t.max;
  const allowedSec = 72;

  const lostText = lost.length
    ? lost.map((l) => `${subjectName(ctx, l.subject)} lost ${Math.round(l.lost)} marks${l.topSection ? `, mostly ${sectionName(ctx, l.subject, l.topSection).toLowerCase()}` : ''}.`).join(' ')
    : 'You lost no marks. Every question was answered right.';
  const slowName = time?.slowestSubject ? subjectName(ctx, time.slowestSubject) : null;

  const primary = mistakes > 0
    ? { label: `Review your mistakes (${mistakes})`, run: () => { nextAction(ctx, 'mock_result', 'review_mistakes'); onReview(false); } }
    : { label: 'Practise your weakest section', run: () => weak ? restart(sectionSpec(ctx, weak.subject, weak.section, ctx.state.answers)) : onDone() };

  return (
    <Shell title="Mock result" onClose={onDone}>
      <div className="rs-lead">
        <p className="hero-number" aria-label={`${trim(t.net)} of ${t.max}`}>{trim(shownNet)} <small>of {t.max}</small></p>
        <p className="rs-sub">{t.correct} right, {t.wrong} wrong, {t.skipped} not answered</p>
        <p className="rs-sub">Time used {usedMin} of {allowedMin} minutes{data.timeUp ? '. Time ran out.' : ''}</p>
        {answered * 100 < answers.length * 15 && <p className="rs-sub">You answered {answered} of {answers.length}. Your score is shown, but it says little about your level.</p>}
      </div>

      <div className="rs-actions rs-first">
        <Button size="lg" block className="pl-primary" onClick={primary.run}>{primary.label}</Button>
      </div>

      <div className="stack rs-sec">
        <Stagger>
          <div className="list"><Row icon="target" title="Where you lost marks" sub={lostText} onClick={() => setSheet('lost')} /></div>
          {guess ? <div className="list"><Row icon="spark" title="Your attempt choices" sub={guessSentence(guess)} onClick={() => setSheet('guess')} /></div> : null}
          {time ? <div className="list"><Row icon="clock" title="Time" sub={`About ${time.avgSeconds} seconds a question against ${allowedSec} allowed${slowName ? `. Slowest in ${slowName}.` : '.'}`} onClick={() => setSheet('time')} /></div> : null}
        </Stagger>
      </div>

      {after.ready && (
        <div className="rs-block">
          <RangeBar estimate={after.estimate} low={after.low} high={after.high} />
          <p className="rs-sub">{bandName(after.band)}. Your range is {rangeText(after.low, after.high)}, based on {data.fairCount} answers.</p>
          <p className="rs-sub">{marksLine(after.low, after.high, expectedNetMarks)} {cutoffLine()}</p>
          <p className="rs-sub">Our mocks may be easier or harder than the real paper. Use this as a guide, not a prediction.</p>
        </div>
      )}

      <div className="rs-links">
        <Button variant="ghost" onClick={() => onReview(true)}>See all {answers.length} questions</Button>
        {weak && <Button variant="ghost" onClick={() => restart(sectionSpec(ctx, weak.subject, weak.section, ctx.state.answers))}>Practise your weakest section</Button>}
      </div>
      {care && WELLBEING}

      <Sheet open={sheet === 'lost'} onClose={() => setSheet(null)} title="Where you lost marks">
        <p className="pl-sheet-text muted">A wrong answer costs 2.66 marks compared with a right one. A question left blank costs 2.</p>
        <p>{lostText}</p>
      </Sheet>
      <Sheet open={sheet === 'guess'} onClose={() => setSheet(null)} title="Your attempt choices">
        <p className="pl-sheet-text muted">A right answer earns 2 marks and a wrong one costs 0.66. Attempting pays off, on average, above a 25% chance of being right.</p>
        {guess && <p>{guessSentence(guess)} You marked {guess.n} answers as Guess and {guess.right} were right.</p>}
      </Sheet>
      <Sheet open={sheet === 'time'} onClose={() => setSheet(null)} title="Time">
        <p className="pl-sheet-text muted">The real paper gives 72 seconds a question on average: 120 minutes for 100 questions.</p>
        {time && <p>Your average was about {time.avgSeconds} seconds a question{slowName ? `, and ${slowName} took longest` : ''}.</p>}
      </Sheet>
    </Shell>
  );
}

/* ---------- 10.1 Mistakes review ---------- */

export function MistakesReview({ data, all, onBack }: { data: EndData; all?: boolean; onBack: () => void }) {
  const ctx = useApp();
  const list = useMemo(() => data.items.filter((q) => {
    const a = data.answers.find((x) => x.qid === q.id);
    return all || !a || a.chosen === null || !a.correct;
  }), [data, all]);
  const [i, setI] = useState(0);
  const [addedSkipped, setAddedSkipped] = useState(false);
  const q = list[i];
  const skippedIds = list.filter((x) => data.answers.find((a) => a.qid === x.id)?.chosen == null).map((x) => x.id);
  const wrongCount = list.filter((x) => { const a = data.answers.find((y) => y.qid === x.id); return a && a.chosen !== null && !a.correct; }).length;
  const last = i === list.length - 1;

  useEffect(() => { if (q) ctx.track('reviewed', 'item:' + q.id, { source: 'mock', qid: q.id }); /* eslint-disable-next-line */ }, [i]);

  if (!q) return <Shell title="Review" onClose={onBack}><p className="muted">Nothing to review.</p></Shell>;
  const a = data.answers.find((x) => x.qid === q.id);
  const chosen = a?.chosen ?? null;

  const addSkipped = () => {
    const now = ctx.now;
    ctx.update((s) => {
      let cards = s.cards;
      for (const id of skippedIds) if (!cards[id]) cards = onWrongAnswer(cards, id, now);
      return { ...s, cards };
    });
    setAddedSkipped(true);
    ctx.toast(`${skippedIds.length} skipped ${skippedIds.length === 1 ? 'question' : 'questions'} added to Revise.`);
  };
  const finish = () => {
    if (!all) {
      const n = wrongCount + (addedSkipped ? skippedIds.length : 0);
      ctx.toast(`${n} ${n === 1 ? 'mistake' : 'mistakes'} added. First review tomorrow.`);
    }
    onBack();
  };

  return (
    <div className="pl rs">
      <header className="pl-top">
        <IconButton icon="back" label="Back to result" onClick={onBack} />
        <div className="pl-prog">
          <Meter value={(i + 1) / list.length} label="Review progress" />
          <span className="pl-count">{all ? 'Question' : 'Mistake'} {i + 1} of {list.length}</span>
        </div>
        <div className="pl-right" />
      </header>
      <div className="pl-scroll">
        <div className="pl-body pl-body-single">
          <div className="pl-q">
            <Stem q={q} />
            <OptionList q={q} chosen={chosen} eliminated={[]} revealed noRule />
            <div className="rs-yourright">
              <p><b>Your answer:</b> {chosen === null ? 'Not answered' : `${'ABCD'[chosen]}. ${q.options[chosen].text}`}</p>
              <p><b>Right answer:</b> {'ABCD'[q.answer]}. {q.options[q.answer].text}</p>
            </div>
            <ReasonList q={q} chosen={chosen} />
            <TrapTag q={q} />
            <KeyFact q={q} />
            {last && !all && skippedIds.length > 0 && !addedSkipped && (
              <Button variant="ghost" onClick={addSkipped}>Add skipped questions to Revise</Button>
            )}
          </div>
        </div>
      </div>
      <footer className="pl-bar rs-bar rs-bar-row">
        <Button variant="secondary" size="lg" disabled={i === 0} onClick={() => setI(i - 1)}>Back</Button>
        <Button size="lg" block className="pl-primary" onClick={last ? finish : () => setI(i + 1)}>{last ? (all ? 'Done' : 'Add to Revise') : 'Next'}</Button>
      </footer>
    </div>
  );
}
