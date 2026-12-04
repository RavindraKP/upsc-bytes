/* The question player: practice (instant feedback), revise (memory ladder) and mock (timed, no feedback).
   Spec: docs/design/screen-spec.md sections 7, 8 and 11.2. Results are in Results.tsx. */
import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { useApp, type AppCtx, type SessionSpec } from '../app/context';
import { Button, IconButton, Icon, Meter, Pill, Sheet, Empty, haptic } from '../components/ui';
import { ConfidenceRow, KeyFact, Ladder, OptionList, ReasonList, Stem, TrapTag } from '../components/Question';
import {
  REVIEW_INTERVALS_DAYS, clearMockDraft, computeGains, markRapid, mockTimeLeftMs, onCardRecall, onWrongAnswer,
  pauseMockDraft, practiceSet, resumeMockDraft, saveMockDraft, setReason, shuffledOrder, startMockDraft
} from '../lib/model';
import { changeOver, isFairAnswer, overallReadiness } from '../lib/readiness';
import { sendReport } from '../lib/cloud';
import type { Answer, AppState, Card, MockDraft, Mode, Question, QuestionReport, Reason } from '../lib/types';
import {
  REASON_CHIPS, REPORT_REASONS, checkLabel, choose, clearPick, draftExpired, emptyPick, formatClock, keyAction, mockMinutes,
  mockTally, paletteCellState, paletteCounts, paletteIndices, reasonsOpenByDefault, reviseLine, setConfidence, timerAnnouncement,
  timerTone, toggleRule, verdictLine, verdictOf, type PaletteFilter, type PickState, type Verdict
} from './playerLogic';
import { EndScreen, MistakesReview, type EndData } from './Results';
import '../styles/player.css';

/* ---------- shell: lets result screens start another session without touching the overlay stack ---------- */

export function Player({ spec }: { spec: SessionSpec }) {
  const [run, setRun] = useState({ spec, n: 0 });
  const restart = useCallback((s: SessionSpec) => setRun((r) => ({ spec: s, n: r.n + 1 })), []);
  return <Session key={run.n} spec={run.spec} restart={restart} />;
}

/** A clock that follows ctx.now but keeps moving between its updates (never reads Date.now). */
function useClock(now: number): () => number {
  const base = useRef({ now, perf: performance.now() });
  useEffect(() => { base.current = { now, perf: performance.now() }; }, [now]);
  return useCallback(() => base.current.now + (performance.now() - base.current.perf), []);
}

function modeFor(spec: SessionSpec): Mode {
  if (spec.mode === 'revise') return 'review';
  if (spec.mode === 'mock') return 'mock';
  if (spec.kind === 'check') return 'diagnostic';
  if (spec.kind === 'checkpoint') return 'checkpoint';
  return 'practice';
}

interface Setup {
  items: Question[];
  resume: MockDraft | null;
  expired: MockDraft | null;
}

function buildSetup(ctx: AppCtx, spec: SessionSpec, now: number): Setup {
  const { catalog, state } = ctx;
  const byIds = (ids: string[]) => ids.map((id) => catalog.byId[id]).filter((q): q is Question => !!q);
  if (spec.mode === 'mock') {
    const d = state.mockDraft;
    if (d && (!spec.qids || spec.qids.join() === d.qids.join())) {
      const items = byIds(d.qids);
      if (items.length) return draftExpired(d, now) ? { items, resume: null, expired: d } : { items, resume: d, expired: null };
    }
    const items = spec.qids ? byIds(spec.qids) : practiceSet(catalog, state, 'mock', {}, Math.random, now);
    return { items, resume: null, expired: null };
  }
  const items = spec.qids ? byIds(spec.qids) : practiceSet(catalog, state, spec.kind, { subject: spec.subject, topic: spec.topic }, Math.random, now);
  return { items: spec.mode === 'revise' ? items.slice(0, 15) : items, resume: null, expired: null };
}

function Session({ spec, restart }: { spec: SessionSpec; restart: (s: SessionSpec) => void }) {
  const ctx = useApp();
  const clock = useClock(ctx.now);
  const [setup] = useState(() => buildSetup(ctx, spec, ctx.now));
  const before = useRef({ answers: ctx.state.answers, cards: ctx.state.cards, sessions: ctx.state.sessions.length, confident: new Set(ctx.state.answers.filter((a) => a.chosen !== null && !a.correct && a.confidence === 'sure').map((a) => a.qid)) });
  const startedAt = useRef(clock());
  const [end, setEnd] = useState<EndData | null>(null);
  const [view, setView] = useState<'summary' | 'review' | 'all'>('summary');

  useEffect(() => { ctx.track('viewed', 'screen', { screen: spec.mode === 'mock' ? 'mock' : spec.mode === 'revise' ? 'revise_player' : 'player' }); /* eslint-disable-next-line */ }, []);

  const leave = useCallback(() => {
    const first = end?.firstEver;
    ctx.close();
    if (first && !ctx.signedIn && ctx.cloudConfigured && !ctx.state.savePromptDismissed) setTimeout(() => ctx.open({ name: 'signin' }), 0);
  }, [ctx, end]);

  if (end) {
    return view !== 'summary'
      ? <MistakesReview data={end} all={view === 'all'} onBack={() => setView('summary')} />
      : <EndScreen data={end} restart={restart} onDone={leave} onReview={(all) => setView(all ? 'all' : 'review')} />;
  }

  if (setup.items.length === 0) {
    return (
      <div className="pl pl-center">
        <Empty icon="spark" title={spec.mode === 'revise' ? 'Nothing to revise yet' : 'No questions here yet'}
          text={spec.mode === 'revise' ? 'When you miss a question it comes back here, 1, 3, 7 and 21 days later.' : 'Try another subject or topic. More questions are on the way.'}
          action={<Button onClick={() => ctx.close()}>Go back</Button>} />
      </div>
    );
  }

  const common = { spec, items: setup.items, clock, before, startedAt, setEnd };
  return spec.mode === 'mock'
    ? <MockSession {...common} resume={setup.resume} expired={setup.expired} />
    : <PracticeSession {...common} />;
}

interface SessionProps {
  spec: SessionSpec;
  items: Question[];
  clock: () => number;
  before: MutableRefObject<{ answers: Answer[]; cards: Record<string, Card>; sessions: number; confident: Set<string> }>;
  startedAt: MutableRefObject<number>;
  setEnd: (e: EndData) => void;
}

/* ---------- shared helpers ---------- */

function useStateRef(state: AppState) {
  const ref = useRef(state);
  ref.current = state;
  return ref;
}

function subjectShort(ctx: AppCtx, q: Question): string {
  return ctx.catalog.subjects.find((s) => s.id === q.subject)?.short ?? q.subject;
}

/** Builds the data the result screens need and records the session, a checkpoint result and the end events. */
function finishSession(ctx: AppCtx, p: SessionProps, answers: Answer[], cardsAfter: Record<string, Card>, outcome: 'finished' | 'left_early', extra?: { timeUp?: boolean; flagged?: number; allowedMs?: number }): EndData {
  const now = p.clock();
  const b = p.before.current;
  const afterAnswers = [...b.answers, ...answers];
  const durationMs = Math.round(now - p.startedAt.current);
  const gains = computeGains(ctx.catalog, { answers: b.answers, cards: b.cards }, { answers: afterAnswers, cards: cardsAfter }, answers, now);
  const rBefore = overallReadiness(ctx.catalog, b.answers, now);
  const rAfter = overallReadiness(ctx.catalog, afterAnswers, now);
  const attempted = answers.filter((a) => a.chosen !== null);
  const correct = attempted.filter((a) => a.correct).length;
  const change = p.spec.kind === 'checkpoint' || p.spec.mode === 'mock' ? changeOver(ctx.catalog, afterAnswers, now, 14) : null;
  const qids = p.items.map((q) => q.id);
  ctx.update((s) => ({
    ...s,
    sessions: [...s.sessions, { ts: now, kind: p.spec.kind, items: answers.length, correct, durationMs }],
    checkpoints: p.spec.kind === 'checkpoint' ? [...s.checkpoints, { ts: now, qids, correct, estimateAfter: rAfter.ready ? rAfter.estimate : null }] : s.checkpoints
  }));
  ctx.track('completed', 'session', { kind: p.spec.kind, items: answers.length, correct, durationMs, outcome });
  if (p.spec.kind === 'checkpoint') ctx.track('completed', 'checkpoint', { n: answers.length, correct, bandBefore: rBefore.band, bandAfter: rAfter.band, rangeWidthAfter: Math.round((rAfter.high - rAfter.low) * 100), changeReal: change?.real ?? null });
  return { fairCount: afterAnswers.filter(isFairAnswer).length, spec: p.spec, qids, answers, outcome, durationMs, gains, before: rBefore, after: rAfter, change, cardsBefore: b.cards, cardsAfter, firstEver: b.sessions === 0, items: p.items, timeUp: extra?.timeUp ?? false, flagged: extra?.flagged ?? 0, allowedMs: extra?.allowedMs ?? 0 };
}

/* ---------- practice and revise ---------- */

interface Feedback {
  verdict: Verdict;
  answer: Answer;
  line: string | null;
  step: number;
  graduated: boolean;
  confidentMistake: boolean;
  reason: Reason | null;
  reasonsOpen: boolean;
  shownAt: number;
}

function PracticeSession(p: SessionProps) {
  const { spec, items, clock } = p;
  const ctx = useApp();
  const stateRef = useStateRef(ctx.state);
  const revise = spec.mode === 'revise';
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<PickState>(emptyPick);
  const [fb, setFb] = useState<Feedback | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [announce, setAnnounce] = useState('');
  const answers = useRef<Answer[]>([]);
  const shownAt = useRef(performance.now());
  const firstTap = useRef<number | null>(null);
  const seenIdx = useRef(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const contRef = useRef<HTMLDivElement>(null);
  const orders = useMemo(() => (revise ? Object.fromEntries(items.map((q) => [q.id, shuffledOrder(q.options.length)])) : {}), [revise, items]);
  const q = items[idx];
  const last = idx === items.length - 1;
  const card = stateRef.current.cards[q.id];

  // present each question once: reset timers, scroll to top, log the event
  useEffect(() => {
    if (seenIdx.current === idx) return;
    seenIdx.current = idx;
    shownAt.current = performance.now();
    firstTap.current = null;
    scrollRef.current?.scrollTo({ top: 0 });
    const prior = stateRef.current.answers.some((a) => a.qid === q.id && a.chosen !== null);
    ctx.track('presented', 'item:' + q.id, { qid: q.id, subject: q.subject, topic: q.topic, difficulty: q.difficulty, position: idx + 1, reason: revise ? 'due' : spec.kind === 'checkpoint' ? 'checkpoint' : 'new', firstAttempt: !prior, fair: !revise });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  useEffect(() => { if (fb) contRef.current?.querySelector('button')?.focus({ preventScroll: true }); }, [fb]);

  const canCheck = checkLabel(pick, last);

  const onChoose = (i: number) => {
    if (fb) return;
    if (firstTap.current === null) firstTap.current = Math.round(performance.now() - shownAt.current);
    setPick((x) => choose(x, i));
    haptic(6);
  };

  const submit = (skipped: boolean) => {
    if (fb) return;
    const now = clock();
    const timeMs = Math.round(performance.now() - shownAt.current);
    const chosen = skipped ? null : pick.chosen;
    const correct = chosen !== null && chosen === q.answer;
    let a: Answer = { qid: q.id, subject: q.subject, changes: pick.changes, eliminated: pick.eliminated, chosen, correct, confidence: skipped ? null : pick.confidence, mode: modeFor(spec), ts: now, timeMs };
    if (!revise) a = markRapid(a, q);
    const early = revise && !!card && card.due > now;
    const apply = (cards: Record<string, Card>): Record<string, Card> => {
      if (chosen === null) return cards;
      if (revise) return onCardRecall(cards, q.id, correct, now, { early });
      return correct ? cards : onWrongAnswer(cards, q.id, now);
    };
    ctx.update((s) => ({ ...s, answers: [...s.answers, a], cards: apply(s.cards) }));
    answers.current = [...answers.current, a];
    const newCards = apply(stateRef.current.cards);
    const nc = newCards[q.id];
    const verdict = verdictOf(chosen, correct);
    let line: string | null = null;
    if (revise && chosen !== null) {
      line = nc
        ? reviseLine({ recalled: correct, graduated: !!nc.graduated, days: REVIEW_INTERVALS_DAYS[Math.min(nc.step, 3)], due: nc.due, early })
        : correct ? 'Recalled.' : 'Not yet. This card is back tomorrow.';
    }
    const confidentMistake = !revise && verdict === 'wrong' && pick.confidence === 'sure';
    const f: Feedback = { verdict, answer: a, line, step: nc?.step ?? card?.step ?? 0, graduated: !!nc?.graduated, confidentMistake, reason: nc?.reason ?? null, reasonsOpen: reasonsOpenByDefault(verdict, skipped ? null : pick.confidence), shownAt: performance.now() };
    setFb(f);
    if (verdict === 'correct') haptic(10);
    setAnnounce(revise && line ? line : verdictLine(verdict));
    if (skipped) ctx.track('skipped', 'item:' + q.id, { qid: q.id, mode: a.mode, responseMs: timeMs });
    else {
      ctx.track('answered', 'item:' + q.id, { qid: q.id, mode: a.mode, subject: q.subject, correct, confidence: a.confidence, responseMs: timeMs, timeToFirstTapMs: firstTap.current, changes: a.changes, eliminatedCount: a.eliminated.length, rapid: !!a.rapid, firstAttempt: !stateRef.current.answers.some((x) => x.qid === q.id && x.chosen !== null) });
      if (revise && nc) ctx.track('reviewed', 'card:' + q.id, { qid: q.id, step: card?.step ?? 0, recalled: correct, confidence: a.confidence, intervalDays: REVIEW_INTERVALS_DAYS[Math.min(nc.step, 3)], graduated: !!nc.graduated });
    }
  };

  const next = () => {
    if (!fb) return;
    ctx.track('viewed', 'feedback:' + q.id, { qid: q.id, dwellMs: Math.round(performance.now() - fb.shownAt), reasonsExpanded: fb.reasonsOpen, factOpened: true });
    if (last) { finish('finished'); return; }
    setIdx(idx + 1);
    setPick(emptyPick);
    setFb(null);
    setAnnounce('');
  };

  const finish = (outcome: 'finished' | 'left_early') => {
    if (answers.current.length === 0) { ctx.close(); return; }
    p.setEnd(finishSession(ctx, p, answers.current, stateRef.current.cards, outcome));
  };

  const askClose = () => {
    if (answers.current.length === 0 && !fb) ctx.close();
    else setLeaveOpen(true);
  };

  // keyboard on desktop
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (leaveOpen || reportOpen || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT')) return;
      const act = keyAction(e.key);
      if (!act) return;
      if (act.type === 'enter') {
        if (t && t.tagName === 'BUTTON' && !(t as HTMLButtonElement).classList.contains('pl-primary')) return;
        e.preventDefault();
        if (fb) next(); else if (canCheck.ready) submit(false);
      } else if (!fb && act.type === 'choose' && act.index < q.options.length) {
        const order = orders[q.id];
        onChoose(order ? order[act.index] : act.index);
      } else if (!fb && act.type === 'confidence') setPick((x) => setConfidence(x, act.value));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const saved = ctx.state.bookmarks.includes(q.id);
  const toggleSave = () => {
    ctx.update((s) => ({ ...s, bookmarks: s.bookmarks.includes(q.id) ? s.bookmarks.filter((x) => x !== q.id) : [...s.bookmarks, q.id] }));
    if (!saved) { ctx.track('saved', 'item:' + q.id, { qid: q.id }); ctx.toast('Saved for revision.'); } else ctx.toast('Removed from saved.');
  };

  const chooseReason = (r: Reason) => {
    if (!fb) return;
    ctx.update((s) => ({ ...s, cards: setReason(s.cards, q.id, r) }));
    setFb({ ...fb, reason: r });
    ctx.track('set', 'reason:' + q.id, { qid: q.id, reason: r });
  };

  const title = revise ? 'Revise' : null;
  const confident = revise && p.before.current.confident.has(q.id);

  return (
    <div className="pl" data-mode={spec.mode}>
      <header className="pl-top">
        <IconButton icon="close" label="Close" onClick={askClose} />
        <div className="pl-prog">
          {title && <span className="pl-title">{title}</span>}
          <Meter value={(idx + (fb ? 1 : 0)) / items.length} label="Session progress" />
          <span className="pl-count">{idx + 1} of {items.length}</span>
        </div>
        <div className="pl-right">{!revise && <Pill>{subjectShort(ctx, q)}</Pill>}</div>
      </header>

      <div className={`pl-scroll ${fb ? 'has-panel' : ''}`} ref={scrollRef}>
        <div className="pl-body">
          <div className="pl-q">
            {revise && (
              <div className="pl-cardbadge">
                <Ladder step={card?.step ?? 0} graduated={card?.graduated} />
                {confident && <span className="pill pill-bad">Confident mistake</span>}
              </div>
            )}
            <Stem q={q} />
            <OptionList q={q} order={orders[q.id]} chosen={fb ? fb.answer.chosen : pick.chosen} eliminated={pick.eliminated} revealed={!!fb} onChoose={onChoose}
              onRule={(i) => setPick((x) => toggleRule(x, i))} />
            {!fb && pick.chosen !== null && <ConfidenceRow value={pick.confidence} onChange={(c) => setPick((x) => setConfidence(x, c))} />}
          </div>

          {fb && (
            <aside className={`pl-panel pl-panel-${fb.verdict}`} aria-label="Result">
              <div className="pl-panel-scroll">
                <h2 className="pl-verdict">
                  <Icon name={fb.verdict === 'correct' ? 'check' : fb.verdict === 'wrong' ? 'cross' : 'strike'} size={26} />
                  <span>{revise && fb.line && fb.verdict !== 'skipped' ? splitLine(fb.line)[0] : verdictLine(fb.verdict)}</span>
                </h2>
                {revise && fb.line && fb.verdict !== 'skipped' && (
                  <p className={`pl-line ${fb.graduated ? 'pl-mastered' : ''}`}>{splitLine(fb.line)[1]}</p>
                )}
                <p className="pl-line">{q.options[q.answer].why}</p>
                {fb.confidentMistake && (
                  <p className="pl-line"><span className="pill pill-bad">Confident mistake</span> You were sure, so this will come back first in Revise.</p>
                )}
                {fb.verdict === 'wrong' && !revise && (
                  <div className="pl-why" role="group" aria-label="Why did you miss it?">
                    <span className="pl-why-title">Why did you miss it?</span>
                    <div className="pl-chips">
                      {REASON_CHIPS.map((c) => (
                        <button key={c.value} type="button" className={`pl-chip ${fb.reason === c.value ? 'on' : ''}`} aria-pressed={fb.reason === c.value} onClick={() => chooseReason(c.value)}>
                          {fb.reason === c.value && <Icon name="check" size={16} />}{c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <TrapTag q={q} />
                <KeyFact q={q} />
                <Expander open={fb.reasonsOpen} onToggle={(o) => setFb({ ...fb, reasonsOpen: o })}>
                  <ReasonList q={q} chosen={fb.answer.chosen} />
                </Expander>
                <div className="pl-tools">
                  <Button variant="ghost" size="sm" icon="bookmark" onClick={toggleSave} aria-pressed={saved}>{saved ? 'Saved' : 'Save for revision'}</Button>
                  <Button variant="ghost" size="sm" icon="flag" onClick={() => setReportOpen(true)}>Report a problem</Button>
                </div>
              </div>
              <div className="pl-panel-foot" ref={contRef}>
                <Button className="pl-primary" size="lg" block onClick={next}>
                  {last ? (revise ? 'See summary' : 'See results') : 'Continue'}
                </Button>
              </div>
            </aside>
          )}
        </div>
      </div>

      {!fb && (
        <footer className="pl-bar">
          <button type="button" className="pl-skip" onClick={() => submit(true)}>Skip this question</button>
          <Button className="pl-primary" size="lg" block disabled={!canCheck.ready} onClick={() => submit(false)}>{canCheck.label}</Button>
        </footer>
      )}

      <div className="sr-only" aria-live="polite" role="status">{announce}</div>

      <Sheet open={leaveOpen} onClose={() => setLeaveOpen(false)} title="End this session?">
        <p className="muted pl-sheet-text">{answers.current.length} {answers.current.length === 1 ? 'answer is' : 'answers are'} saved and will count.</p>
        <div className="stack">
          <Button size="lg" block onClick={() => setLeaveOpen(false)}>Keep going</Button>
          <Button variant="secondary" size="lg" block onClick={() => { setLeaveOpen(false); finish('left_early'); }}>End and save</Button>
        </div>
      </Sheet>
      <ReportSheet open={reportOpen} qid={q.id} onClose={() => setReportOpen(false)} />
    </div>
  );
}

function splitLine(line: string): [string, string] {
  const i = line.indexOf('. ');
  return i < 0 ? [line, ''] : [line.slice(0, i + 1), line.slice(i + 2)];
}

function Expander({ open, onToggle, children }: { open: boolean; onToggle: (o: boolean) => void; children: ReactNode }) {
  return (
    <div className="pl-exp">
      <button type="button" className="pl-exp-btn" aria-expanded={open} onClick={() => onToggle(!open)}>
        <span>Why not the others</span>
        <Icon name="chevron" size={18} className={open ? 'pl-rot' : ''} />
      </button>
      {open && children}
    </div>
  );
}

function ReportSheet({ open, qid, onClose }: { open: boolean; qid: string; onClose: () => void }) {
  const ctx = useApp();
  const [reason, setReasonState] = useState<QuestionReport['reason']>('wrong_answer');
  const [note, setNote] = useState('');
  const send = () => {
    const report: QuestionReport = { qid, reason, note: note.trim().slice(0, 500), ts: ctx.now };
    ctx.update((s) => ({ ...s, reports: [...s.reports, report] }));
    ctx.track('reported', 'item:' + qid, { qid, reason });
    const online = typeof navigator === 'undefined' || navigator.onLine !== false;
    if (ctx.signedIn && online) void sendReport(ctx.state.userId, report);
    ctx.toast(online ? 'Thank you. Your report was sent.' : 'Saved. It will be sent when you are back online.');
    setNote('');
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title="Report a problem">
      <div className="stack">
        <div className="pl-radios" role="radiogroup" aria-label="What is wrong?">
          {REPORT_REASONS.map((r) => (
            <button key={r.value} type="button" role="radio" aria-checked={reason === r.value} className={`pl-radio ${reason === r.value ? 'on' : ''}`} onClick={() => setReasonState(r.value)}>
              <span className="pl-radio-dot" aria-hidden="true">{reason === r.value && <Icon name="check" size={14} />}</span>{r.label}
            </button>
          ))}
        </div>
        <div className="field">
          <label htmlFor="report-note">A short note (optional, stays on your device until sent)</label>
          <textarea id="report-note" className="input pl-note" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        <Button size="lg" block onClick={send}>Send</Button>
      </div>
    </Sheet>
  );
}

/* ---------- mock ---------- */

function MockSession(p: SessionProps & { resume: MockDraft | null; expired: MockDraft | null }) {
  const { spec, items, clock } = p;
  const ctx = useApp();
  const stateRef = useStateRef(ctx.state);
  // a resumed mock passes its remaining time as timeLimitSec, so the full allowance comes from the paper length
  const allowedMs = (p.resume || !spec.timeLimitSec ? mockMinutes(items.length) * 60 : spec.timeLimitSec) * 1000;
  const [draft, setDraft] = useState<MockDraft>(() => p.resume ?? p.expired ?? startMockDraft(items.map((q) => q.id), clock(), allowedMs));
  const draftRef = useRef(draft);
  const [, setTick] = useState(0);
  const [menu, setMenu] = useState(false);
  const [palette, setPalette] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [filter, setFilter] = useState<PaletteFilter>('all');
  const [announce, setAnnounce] = useState('');
  const submitted = useRef(false);
  const times = useRef<Record<string, number>>({});
  const qStart = useRef(performance.now());
  const prevLeft = useRef<number>(Infinity);
  const scrollRef = useRef<HTMLDivElement>(null);
  const idx = Math.min(draft.index, items.length - 1);
  const q = items[idx];
  const cur: PickState = (draft.answers[q.id] as PickState | undefined) ?? emptyPick;
  const flagged = draft.flags.includes(q.id);

  const commit = useCallback((d: MockDraft) => {
    draftRef.current = d;
    setDraft(d);
    ctx.update((s) => saveMockDraft(s, d));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (p.resume) ctx.track('set', 'pause:mock', { paused: false, resumed: true });
    else if (!p.expired) {
      ctx.update((s) => saveMockDraft(s, draftRef.current));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const leaveQ = () => {
    if (!draftRef.current.paused) times.current[q.id] = (times.current[q.id] ?? 0) + (performance.now() - qStart.current);
    qStart.current = performance.now();
  };

  const submit = (timeUp: boolean) => {
    if (submitted.current) return;
    submitted.current = true;
    leaveQ();
    const d = draftRef.current;
    const now = clock();
    const answers: Answer[] = items.map((x) => {
      const a0 = d.answers[x.id];
      const chosen = a0?.chosen ?? null;
      const t = Math.round(times.current[x.id] ?? 0);
      const a: Answer = { qid: x.id, subject: x.subject, changes: a0?.changes ?? 0, eliminated: a0?.eliminated ?? [], chosen, correct: chosen !== null && chosen === x.answer, confidence: chosen === null ? null : a0?.confidence ?? null, mode: 'mock', ts: now, timeMs: t };
      return t > 0 ? markRapid(a, x) : a;
    });
    let cards = stateRef.current.cards;
    for (const a of answers) if (a.chosen !== null && !a.correct) cards = onWrongAnswer(cards, a.qid, now);
    const tally = mockTally(answers);
    const left = mockTimeLeftMs(d, now);
    const durationMs = Math.max(0, Math.round(allowedMs - left));
    ctx.update((s) => {
      let c = s.cards;
      for (const a of answers) if (a.chosen !== null && !a.correct) c = onWrongAnswer(c, a.qid, now);
      return clearMockDraft({ ...s, answers: [...s.answers, ...answers], cards: c, mocks: [...s.mocks, { ts: now, qids: items.map((x) => x.id), correct: tally.correct, wrong: tally.wrong, skipped: tally.skipped, net: tally.net, durationMs }] });
    });
    ctx.track('completed', 'mock', { correct: tally.correct, wrong: tally.wrong, skipped: tally.skipped, net: tally.net, durationMs, flagged: d.flags.length, timeUp });
    if (timeUp) ctx.toast('Time is up. Your mock was submitted.');
    const startedAt = { current: now - durationMs };
    const data = finishSession(ctx, { ...p, startedAt }, answers, cards, 'finished', { timeUp, flagged: d.flags.length, allowedMs });
    p.setEnd(data);
  };

  // expired pause: submit as it stands
  useEffect(() => { if (p.expired) submit(false); /* eslint-disable-next-line */ }, []);

  // the clock: derived from the stored end time, so a refresh or a sleeping phone never loses time
  const now = clock();
  const left = mockTimeLeftMs(draft, now);
  useEffect(() => {
    if (draft.paused) return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [draft.paused]);
  useEffect(() => {
    const msg = timerAnnouncement(prevLeft.current, left);
    prevLeft.current = left;
    if (msg) setAnnounce(msg);
    if (left <= 0 && !draft.paused) submit(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  });

  useEffect(() => { scrollRef.current?.scrollTo({ top: 0 }); qStart.current = performance.now(); ctx.track('presented', 'item:' + q.id, { qid: q.id, subject: q.subject, topic: q.topic, difficulty: q.difficulty, position: idx + 1, reason: 'mock', firstAttempt: !stateRef.current.answers.some((a) => a.qid === q.id && a.chosen !== null), fair: true }); /* eslint-disable-next-line */ }, [idx]);

  const setPickFor = (fn: (x: PickState) => PickState) => {
    const d = draftRef.current;
    const next = fn((d.answers[q.id] as PickState | undefined) ?? emptyPick);
    commit({ ...d, answers: { ...d.answers, [q.id]: next } });
  };
  const go = (i: number) => {
    if (i < 0 || i >= items.length || i === idx) return;
    leaveQ();
    commit({ ...draftRef.current, index: i });
  };
  const toggleFlag = () => {
    const d = draftRef.current;
    const on = !d.flags.includes(q.id);
    commit({ ...d, flags: on ? [...d.flags, q.id] : d.flags.filter((x) => x !== q.id) });
    ctx.track('set', 'flag:' + q.id, { qid: q.id, flagged: on });
  };
  const pause = () => {
    leaveQ();
    commit(pauseMockDraft(draftRef.current, clock()));
    setMenu(false);
    ctx.track('set', 'pause:mock', { paused: true });
  };
  const resume = () => {
    commit(resumeMockDraft(draftRef.current, clock()));
    qStart.current = performance.now();
    ctx.track('set', 'pause:mock', { paused: false });
  };
  const openPalette = () => { setPalette(true); ctx.track('opened', 'palette:mock', { position: idx + 1 }); };

  const counts = paletteCounts(draft);
  const ready = cur.chosen !== null && cur.confidence !== null;
  const lastQ = idx === items.length - 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (menu || palette || confirm || draft.paused || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT')) return;
      const act = keyAction(e.key);
      if (!act) return;
      if (act.type === 'choose' && act.index < q.options.length) setPickFor((x) => choose(x, act.index));
      else if (act.type === 'confidence') setPickFor((x) => setConfidence(x, act.value));
      else if (act.type === 'enter' && !(t && t.tagName === 'BUTTON')) {
        e.preventDefault();
        if (lastQ) openPalette(); else if (ready || cur.chosen === null) go(idx + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (draft.paused) {
    return (
      <div className="pl pl-center">
        <div className="pl-paused" role="alertdialog" aria-labelledby="paused-title">
          <Icon name="clock" size={32} />
          <h1 className="serif" id="paused-title">Mock paused</h1>
          <p className="muted">Resume when you are ready. The clock is stopped at {formatClock(left)}. You can come back to a paused mock for 24 hours.</p>
          <Button size="lg" block className="pl-primary" onClick={resume}>Resume</Button>
          <Button variant="ghost" onClick={() => ctx.close()}>Leave for now</Button>
        </div>
      </div>
    );
  }

  const tone = timerTone(left);
  const minutesLeft = Math.ceil(left / 60000);
  const confirmText = `You answered ${counts.answered} of ${items.length}, flagged ${counts.flagged}, and have ${minutesLeft} ${minutesLeft === 1 ? 'minute' : 'minutes'} left.`;

  return (
    <div className="pl" data-mode="mock">
      <header className="pl-top">
        <IconButton icon="close" label="Pause or submit" onClick={() => setMenu(true)} />
        <div className="pl-prog">
          <Meter value={counts.answered / items.length} label="Questions answered" />
          <span className="pl-count">Q {idx + 1} of {items.length}</span>
        </div>
        <div className="pl-right">
          <span className={`pl-timer pl-timer-${tone}`} role="timer" aria-label={`${formatClock(left)} left`}><Icon name="clock" size={16} />{formatClock(left)}</span>
        </div>
      </header>

      <div className="pl-scroll" ref={scrollRef}>
        <div className="pl-body pl-body-single">
          <div className="pl-q">
            <Stem q={q} />
            <OptionList q={q} chosen={cur.chosen} eliminated={cur.eliminated} onChoose={(i) => { setPickFor((x) => choose(x, i)); haptic(6); }} onRule={(i) => setPickFor((x) => toggleRule(x, i))} />
            {cur.chosen !== null && <ConfidenceRow value={cur.confidence} onChange={(c) => setPickFor((x) => setConfidence(x, c))} />}
            <div className="pl-mocktools">
              <button type="button" className={`pl-flag ${flagged ? 'on' : ''}`} aria-pressed={flagged} onClick={toggleFlag}>
                <Icon name="flag" size={18} />{flagged ? 'Flagged for review' : 'Flag for review'}
              </button>
              {cur.chosen !== null && <button type="button" className="pl-skip pl-clear" onClick={() => setPickFor(clearPick)}>Clear answer</button>}
            </div>
          </div>
        </div>
      </div>

      <footer className="pl-bar pl-bar-mock">
        <Button variant="secondary" size="lg" disabled={idx === 0} onClick={() => go(idx - 1)}>Previous</Button>
        <Button variant="secondary" size="lg" onClick={openPalette}>Questions</Button>
        {lastQ ? (
          <Button className="pl-primary" size="lg" onClick={openPalette}>Review and submit</Button>
        ) : cur.chosen === null ? (
          <Button variant="ghost" size="lg" onClick={() => go(idx + 1)}>Next</Button>
        ) : (
          <Button className="pl-primary" size="lg" disabled={!ready} onClick={() => go(idx + 1)}>Save and next</Button>
        )}
      </footer>

      <div className="sr-only" aria-live="polite" role="status">{announce}</div>

      <Sheet open={menu} onClose={() => setMenu(false)} title="Pause or submit?">
        <div className="stack">
          <Button size="lg" block onClick={() => setMenu(false)}>Keep working</Button>
          <Button variant="secondary" size="lg" block onClick={pause}>Pause the mock</Button>
          <Button variant="secondary" size="lg" block onClick={() => { setMenu(false); setConfirm(true); }}>Submit mock</Button>
          <p className="faint">The real exam has no pause. You can resume a paused mock for 24 hours.</p>
        </div>
      </Sheet>

      <Sheet open={palette} onClose={() => setPalette(false)} title="Questions">
        <p className="pl-sheet-text muted">{counts.answered} answered, {counts.flagged} flagged, {counts.unanswered} not answered</p>
        <div className="pl-filters" role="radiogroup" aria-label="Show">
          {(['all', 'flagged', 'unanswered'] as PaletteFilter[]).map((f) => (
            <button key={f} type="button" role="radio" aria-checked={filter === f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f === 'flagged' ? 'Flagged' : 'Not answered'}
            </button>
          ))}
        </div>
        <div className="pl-grid">
          {paletteIndices(draft, filter).map((i) => {
            const st = paletteCellState(draft, i);
            return (
              <button key={i} type="button" className={`pl-cell ${st} ${i === idx ? 'current' : ''}`} aria-current={i === idx ? 'true' : undefined}
                aria-label={`Question ${i + 1}, ${st === 'answered' ? 'answered' : st === 'flagged' ? 'flagged' : 'not answered'}`}
                onClick={() => { go(i); setPalette(false); }}>
                {i + 1}{st === 'flagged' && <Icon name="flag" size={12} className="pl-cell-flag" />}
              </button>
            );
          })}
          {paletteIndices(draft, filter).length === 0 && <p className="muted">Nothing here.</p>}
        </div>
        <Button size="lg" block className="pl-sheet-submit" onClick={() => { setPalette(false); setConfirm(true); }}>Submit mock</Button>
      </Sheet>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Submit your mock?">
        <p className="pl-sheet-text muted">{confirmText}</p>
        <div className="stack">
          <Button size="lg" block onClick={() => { setConfirm(false); submit(false); }}>Submit mock</Button>
          <Button variant="secondary" size="lg" block onClick={() => setConfirm(false)}>Keep working</Button>
        </div>
      </Sheet>
    </div>
  );
}

