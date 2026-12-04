/* Test hub: one place to take any scored or timed test, or start a practice set. */
import { useEffect, useMemo, useState } from 'react';
import { useApp, type SessionSpec } from '../app/context';
import { Button, Card, Icon, Pill, Section, Sheet } from '../components/ui';
import { DAY, mockTimeLeftMs } from '../lib/model';
import { checkpointDue, isFairAnswer } from '../lib/readiness';
import { begin, checkSpec, checkpointSpec, mockSpec, plural, practiceSpec, Tap } from './shared';

interface RowProps { icon: string; title: string; sub: string; value?: string; onClick?: () => void; disabled?: boolean; note?: string }

function TestRow({ icon, title, sub, value, onClick, disabled, note }: RowProps) {
  return (
    <button className="list-btn" disabled={disabled || !onClick} onClick={onClick} aria-label={`${title}. ${sub}${value ? '. ' + value : ''}${note ? '. ' + note : ''}`}>
      <span className="row-icon"><Icon name={icon} size={20} /></span>
      <span className="row-main">
        <span className="row-title">{title}</span>
        <span className="row-sub">{note ?? sub}</span>
      </span>
      {value && <span className="row-sub" style={{ textAlign: 'right', maxWidth: 110 }}>{value}</span>}
      {onClick && !disabled && <Icon name="chevron" size={18} className="row-chev" />}
    </button>
  );
}

export function TestHub() {
  const ctx = useApp();
  const { state, catalog, now } = ctx;
  const [subject, setSubject] = useState<string>('all');
  const [pickFor, setPickFor] = useState<null | 'check'>(null);
  const [pending, setPending] = useState<null | { spec: SessionSpec; minutes: number; n: number; label: string }>(null);

  useEffect(() => { ctx.track('viewed', 'screen', { screen: 'test' }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const fairAnswers = state.answers.filter(isFairAnswer);
  const hasFair = fairAnswers.length > 0;
  const due = checkpointDue(state, now);
  const lastCp = state.checkpoints.length ? Math.max(...state.checkpoints.map((c) => c.ts)) : hasFair ? Math.min(...fairAnswers.map((a) => a.ts)) : now;
  const cpDays = Math.max(1, Math.ceil((lastCp + 14 * DAY - now) / DAY));

  const live = catalog.live;
  const sub = subject === 'all' ? undefined : subject;
  const seen = useMemo(() => new Set(state.answers.map((a) => a.qid)), [state.answers]);
  const unseenAll = catalog.questions.filter((q) => !seen.has(q.id) && (catalog.live.find((s) => s.id === q.subject)?.weight ?? 0) > 0).length;
  const unseenSub = sub ? catalog.questions.filter((q) => q.subject === sub && !seen.has(q.id)).length : unseenAll;
  const mockN = Math.min(100, unseenAll);
  const mockMin = Math.round((mockN * 72) / 60);
  const miniOk = unseenSub >= 25;
  const mockOk = unseenAll >= 25;

  const askMock = (n: number, label: string, subj?: string) => {
    const spec = mockSpec(state, catalog, n, subj);
    const count = spec.qids?.length ?? n;
    setPending({ spec, n: count, minutes: Math.round((count * 72) / 60), label });
  };

  const startCheck = (id?: string) => {
    const target = id ?? sub;
    if (!target) { setPickFor('check'); return; }
    begin(ctx, checkSpec(catalog, target), 'test_hub');
  };

  const open = (kind: string) => ctx.track('opened', 'next_action', { screen: 'test', kind });

  /* The recommended test. */
  let reco: { title: string; reason: string; cta: string; run: () => void };
  if (due) {
    reco = { title: 'Checkpoint', reason: 'It has been two weeks. Fresh questions show whether your range has really moved.', cta: 'Start checkpoint', run: () => begin(ctx, checkpointSpec(), 'test_hub') };
  } else if (!hasFair) {
    reco = { title: 'Check', reason: 'A short check shows where you stand today. 12 questions in one subject, about 10 minutes.', cta: 'Start check', run: () => startCheck() };
  } else if (miniOk) {
    reco = { title: 'Mini mock', reason: '25 questions in 30 minutes, timed like the real paper. Answers are shown at the end.', cta: 'Start mock', run: () => askMock(25, 'Mini mock', sub) };
  } else {
    reco = { title: 'Standard practice', reason: '20 questions, about 20 minutes. New mocks open once you have 25 unseen questions.', cta: 'Start practice', run: () => begin(ctx, practiceSpec('daily', sub), 'test_hub') };
  }

  const draft = state.mockDraft;

  return (
    <div className="screen">
      <div className="t-head"><h1 className="page-title">Test</h1><p className="t-sub">Pick a test, or take the one we suggest.</p></div>

      <Card tone="marigold" className="reco" >
        <Pill tone="marigold">Recommended</Pill>
        <h2 className="reco-title">{reco.title}</h2>
        <p className="muted">{reco.reason}</p>
        <Button size="lg" block onClick={() => { open(reco.title); reco.run(); }}>{reco.cta}</Button>
      </Card>

      {draft && (
        <Section>
          <div className="list">
            <TestRow icon="clock" title="Resume your mock" sub={`${plural(draft.qids.length, 'question')}, ${Math.ceil(mockTimeLeftMs(draft, now) / 60000)} minutes left`}
              onClick={() => begin(ctx, { kind: 'mock', mode: 'mock', title: 'Mock test', qids: draft.qids, timeLimitSec: Math.round(mockTimeLeftMs(draft, now) / 1000) }, 'test_hub')} />
          </div>
        </Section>
      )}

      <Section title="Subject">
        <div className="chips" role="radiogroup" aria-label="Subject for Check, Mini mock and Practice">
          <button className={`chip ${subject === 'all' ? 'on' : ''}`} role="radio" aria-checked={subject === 'all'} onClick={() => setSubject('all')}>All subjects</button>
          {live.map((s) => (
            <button key={s.id} className={`chip ${subject === s.id ? 'on' : ''}`} role="radio" aria-checked={subject === s.id} onClick={() => setSubject(s.id)}>{s.short}</button>
          ))}
          {catalog.subjects.filter((s) => s.status === 'coming').map((s) => (
            <button key={s.id} className="chip" disabled aria-label={`${s.name}, coming soon`}>{s.short} <small>Soon</small></button>
          ))}
        </div>
      </Section>

      <Section title="Tests">
        <div className="list">
          <TestRow icon="target" title="Check" sub="12 questions, about 10 minutes. See where you stand in one subject." onClick={() => { open('check'); startCheck(); }} />
          <TestRow icon="flag" title="Checkpoint" sub="15 new questions across subjects, about 15 minutes. Every two weeks, shows whether your range has really moved."
            note={!due ? (hasFair ? `Available in ${plural(cpDays, 'day')}` : 'Available after your first check') : undefined}
            disabled={!due} onClick={() => { open('checkpoint'); begin(ctx, checkpointSpec(), 'test_hub'); }} />
          <TestRow icon="clock" title="Mock test" sub={`${mockN} questions, ${mockMin} minutes, no feedback until the end.`}
            note={!mockOk ? `Needs 25 new questions. You have ${unseenAll} left.` : undefined}
            disabled={!mockOk} onClick={() => { open('mock'); askMock(Math.min(100, unseenAll), 'Mock test'); }} />
          <TestRow icon="clock" title="Mini mock" sub="25 questions, 30 minutes, timed like the real paper."
            note={!miniOk ? `Needs 25 new questions. You have ${unseenSub} left.` : undefined}
            disabled={!miniOk} onClick={() => { open('mini_mock'); askMock(25, 'Mini mock', sub); }} />
        </div>
        {hasFair && !due && (
          <div className="link-row"><Button variant="ghost" onClick={() => { open('checkpoint_early'); begin(ctx, checkpointSpec(), 'test_hub'); }}>Take the checkpoint early</Button></div>
        )}
      </Section>

      <Section title="Practice">
        <div className="list">
          <TestRow icon="bolt" title="Quick 5" sub="5 questions, about 5 minutes." onClick={() => { open('quick'); begin(ctx, practiceSpec('quick', sub), 'test_hub'); }} />
          <TestRow icon="list" title="Standard" sub="20 questions, about 20 minutes." onClick={() => { open('daily'); begin(ctx, practiceSpec('daily', sub), 'test_hub'); }} />
          <TestRow icon="spark" title="Deep" sub="30 questions, about 35 minutes." onClick={() => { open('deep'); begin(ctx, practiceSpec('deep', sub), 'test_hub'); }} />
          <TestRow icon="learn" title="By topic" sub="Choose a topic in Learn and practise it." onClick={() => { open('topic'); ctx.setTab('learn'); }} />
        </div>
        <p className="faint" style={{ marginTop: 8 }}>
          Marks count in every test: <Tap title="How marking works" body={
            <>
              <p>A right answer earns 2 marks. A wrong answer loses 0.66. A skipped question scores 0.</p>
              <p>On average, attempting pays off when your chance of being right is above 25%.</p>
            </>
          }>+2 for right, -0.66 for wrong</Tap>.
        </p>
      </Section>

      <Sheet open={!!pending} onClose={() => setPending(null)} title="Before you start">
        {pending && (
          <div className="stack">
            <ul className="check-list" style={{ padding: 0, margin: 0 }}>
              <li><Icon name="list" size={20} /><span>{plural(pending.n, 'question')}.</span></li>
              <li><Icon name="clock" size={20} /><span>{plural(pending.minutes, 'minute')}.</span></li>
              <li><Icon name="target" size={20} /><span>+2 for a right answer, -0.66 for a wrong one.</span></li>
              <li><Icon name="eye" size={20} /><span>No answers shown until you submit.</span></li>
              <li><Icon name="revise" size={20} /><span>You can pause if you need to. The real exam has no pause.</span></li>
              <li><Icon name="lock" size={20} /><span>Works offline. The questions are already on this device.</span></li>
            </ul>
            <Button size="lg" block onClick={() => { const p = pending; setPending(null); begin(ctx, p.spec, 'test_hub'); }}>Start the clock</Button>
            <Button variant="ghost" block onClick={() => setPending(null)}>Not now</Button>
          </div>
        )}
      </Sheet>

      <Sheet open={pickFor === 'check'} onClose={() => setPickFor(null)} title="Pick a subject you have studied">
        <div className="list">
          {live.map((s) => (
            <button key={s.id} className="list-btn" onClick={() => { setPickFor(null); setSubject(s.id); begin(ctx, checkSpec(catalog, s.id), 'test_hub'); }}>
              <span className="row-main"><span className="row-title">{s.name}</span></span>
              <Icon name="chevron" size={18} className="row-chev" />
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}
