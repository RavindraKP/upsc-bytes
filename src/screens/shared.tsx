/* Helpers shared by the tab screens: tappable explanations, range blocks, session specs, small preferences. */
import { useState, type ReactNode } from 'react';
import '../styles/tabs.css';
import { useApp, type AppCtx, type SessionSpec } from '../app/context';
import { Button, Icon, Meter, RangeBar, Ring, Sheet } from '../components/ui';
import type { Answer, AppState, Band, Catalog, Question, Subject } from '../lib/types';
import {
  DAY, diagnosticSet, expectedNetMarks, mockSet, prioritisedDueCards, reviseEarlySet, revisionQueue, topicPracticeSet,
  type DaysStudied
} from '../lib/model';
import { fairItems, type OverallReadiness, type SubjectReadiness } from '../lib/readiness';
import { CUTOFF } from './facts';

/* ---------- Words and numbers ---------- */

export const BAND_LABEL: Record<Band, string> = { building: 'Building', within_reach: 'Within reach', competitive: 'Competitive' };
export const NOT_READY_N = 25;
export const pc = (x: number) => Math.round(x * 100);
export const rangeWords = (low: number, high: number) => `${pc(low)} to ${pc(high)}%`;
export const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`;

export function straddleLine(s: [Band, Band] | null): string | null {
  return s ? `Your range crosses the line between ${BAND_LABEL[s[0]]} and ${BAND_LABEL[s[1]]}.` : null;
}

/** Joins names as "A", "A and B", "A, B and C". */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names.join('');
  return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
}

export function fairCount(catalog: Catalog, answers: Answer[], now: number): number {
  return fairItems(catalog, answers, now).length;
}

/* ---------- Tappable numbers ---------- */

/** A number or phrase that opens a short plain-language explanation when tapped. */
export function Tap({ children, title, body, block, plain, onOpen }: { children: ReactNode; title: string; body: ReactNode; block?: boolean; plain?: boolean; onOpen?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className={block ? 'tapblock' : plain ? 'tapplain' : 'tapnum'} aria-haspopup="dialog"
        onClick={() => { setOpen(true); onOpen?.(); }}>{children}</button>
      <Sheet open={open} onClose={() => setOpen(false)} title={title}>
        <div className="explain">{body}</div>
        <div className="sheet-actions"><Button variant="secondary" block onClick={() => setOpen(false)}>Close</Button></div>
      </Sheet>
    </>
  );
}

export function MarksLine({ low, high }: { low: number; high: number }) {
  const x = Math.round(expectedNetMarks(low) * 90);
  const y = Math.round(expectedNetMarks(high) * 90);
  return (
    <p className="marksline">
      <Tap title="How the marks estimate works" body={
        <>
          <p>Each right answer earns 2 marks and each wrong answer loses 0.66. We take the low and high ends of your range and work out the average marks from attempting 90 questions at that accuracy.</p>
          <p>Real papers vary, so treat this as a guide. {CUTOFF.text}</p>
        </>
      }>{`At this range, attempting 90 questions would score about ${x} to ${y} of 200.`}</Tap>
      {' '}{CUTOFF.text}
    </p>
  );
}

type RangeLike = Pick<OverallReadiness, 'estimate' | 'low' | 'high' | 'ready' | 'band' | 'straddle'>;

/** The readiness visual with its words. Never shows a bare number. */
export function RangeBlock({ r, n, extra, showMarks = true }: { r: RangeLike; n: number; extra?: ReactNode; showMarks?: boolean }) {
  const ctx = useApp();
  const track = () => ctx.track('opened', 'explainer', { which: 'how_score_works' });
  return (
    <div className="rblock">
      <div className="rblock-band">{r.band ? BAND_LABEL[r.band] : ''}</div>
      <div className="rblock-range">
        <Tap title="What this range means" onOpen={track} body={
          <>
            <p>The blue band is an 80% range. Your true level on UPSC-level questions is inside it about 8 times in 10.</p>
            <p>The two lines mark 50% and 65%. Below 50% is Building, 50 to 65% is Within reach, and 65% or more is Competitive.</p>
            <p>The band gets narrower as you answer more questions.</p>
          </>
        }>{rangeWords(r.low, r.high)}</Tap>
      </div>
      <RangeBar estimate={r.estimate} low={r.low} high={r.high} />
      <div className="rblock-meta">
        based on{' '}
        <Tap title="What counts as an answer" body={
          <>
            <p>Only your first attempt at each question counts. Skipped questions and revision do not.</p>
            <p>Very fast answers, and questions you saw again later, are left out too.</p>
            <p>Recent answers count more. An answer's weight halves every 21 days.</p>
          </>
        }>{plural(n, 'answer')}</Tap>
        {extra}
      </div>
      {straddleLine(r.straddle) && <div className="rblock-warn">{straddleLine(r.straddle)}</div>}
      {showMarks && <MarksLine low={r.low} high={r.high} />}
    </div>
  );
}

/** Shown in place of a range until there is enough evidence. */
export function NotReady({ n, label = 'to show your range' }: { n: number; label?: string }) {
  const done = Math.min(1, n / NOT_READY_N);
  return (
    <div className="strip-empty">
      <Ring value={done} size={52} tone="marigold">{Math.min(n, NOT_READY_N)}</Ring>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700 }}>
          <Tap title="Why not a range yet" body={
            <>
              <p>One or two answers say very little. A range this early would be a guess dressed as a fact.</p>
              <p>After about {NOT_READY_N} answers in one subject we can show an honest range with its width.</p>
            </>
          }>{`${Math.min(n, NOT_READY_N)} of about ${NOT_READY_N} answers`}</Tap>
        </div>
        <div className="muted small">{label}</div>
        <div style={{ marginTop: 8 }}><Meter value={done} tone="marigold" label={`${n} of about ${NOT_READY_N} answers`} /></div>
      </div>
    </div>
  );
}

/* ---------- Days studied ---------- */

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'U'];

export function DaysStrip({ data }: { data: DaysStudied }) {
  const [open, setOpen] = useState(false);
  const text = `${plural(data.count, 'day')} studied this week`;
  return (
    <>
      <button className="days" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={text + '. Tap to see how this is counted.'}>
        <span className="days-dots" aria-hidden="true">
          {DAY_LETTERS.map((l, i) => (
            <span key={i} className={`day ${data.days[i] ? 'on' : ''} ${i === data.todayIndex ? 'today' : ''}`}>
              <span className="day-dot" />{l}
            </span>
          ))}
        </span>
        <span className="days-text">{data.count}<span className="sr-only"> {text}</span></span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Days studied">
        <div className="explain">
          <p><b>{text}.</b></p>
          <p>A day counts when you finish at least 3 answers or card reviews. The week runs from Monday to Sunday and starts again from zero each Monday. Nothing is lost when a new week begins.</p>
        </div>
        <div className="sheet-actions"><Button variant="secondary" block onClick={() => setOpen(false)}>Close</Button></div>
      </Sheet>
    </>
  );
}

/* ---------- Session specs ---------- */

export type Entry = 'today_hero' | 'tile' | 'test_hub' | 'topic_sheet' | 'subject_detail' | 'revise_hub' | 'progress' | 'learn';

/** Starts a session and records it. */
export function begin(ctx: AppCtx, spec: SessionSpec, entry: Entry) {
  ctx.track('started', 'session', { kind: spec.kind, subject: spec.subject, planned: spec.qids?.length, entry });
  ctx.start(spec);
}

export function subjectName(catalog: Catalog, id?: string): string {
  return catalog.subjects.find((s) => s.id === id)?.name ?? '';
}

export function checkSpec(catalog: Catalog, subject: string): SessionSpec {
  return { kind: 'check', mode: 'practice', title: `Check: ${subjectName(catalog, subject)}`, subject };
}

export function checkpointSpec(): SessionSpec {
  return { kind: 'checkpoint', mode: 'practice', title: 'Checkpoint' };
}

export function practiceSpec(kind: 'quick' | 'daily' | 'deep', subject?: string): SessionSpec {
  const title = kind === 'quick' ? 'Quick 5' : kind === 'daily' ? 'Standard practice' : 'Deep practice';
  return { kind, mode: 'practice', title, subject };
}

/** Today's revision cards (confident mistakes first). Optionally one subject, or confident mistakes only. */
export function reviseSpec(state: AppState, catalog: Catalog, now: number, opts: { subject?: string; confidentOnly?: boolean } = {}): SessionSpec {
  const q = revisionQueue(catalog, state.cards, state.answers, now, opts.subject);
  let ids = q.cards.map((c) => c.qid);
  if (opts.confidentOnly) ids = confidentDue(state, catalog, now).map((c) => c.qid).slice(0, 15);
  return { kind: 'revise', mode: 'revise', title: opts.confidentOnly ? 'Confident mistakes' : 'Revise', subject: opts.subject, qids: ids };
}

export function confidentDue(state: AppState, catalog: Catalog, now: number) {
  const confident = new Set<string>();
  for (const a of state.answers) if (a.chosen !== null && !a.correct) {
    if (a.confidence === 'sure') confident.add(a.qid); else confident.delete(a.qid);
  }
  return prioritisedDueCards(catalog, state.cards, state.answers, now).filter((c) => confident.has(c.qid));
}

export function reviseEarlySpec(state: AppState, catalog: Catalog, now: number): SessionSpec {
  return { kind: 'revise', mode: 'revise', title: 'Revise early', qids: reviseEarlySet(catalog, state, 15, undefined, now).map((q) => q.id) };
}

export function mockSpec(state: AppState, catalog: Catalog, n: number, subject?: string): SessionSpec {
  const qs = mockSet(catalog, state.answers, subject ? [subject] : state.focusSubjects, n);
  return {
    kind: 'mock', mode: 'mock', title: n >= 100 ? 'Mock test' : 'Mini mock', subject,
    qids: qs.map((q) => q.id), timeLimitSec: Math.round(qs.length * 72)
  };
}

/** Questions of one section, unseen first. */
export function sectionQids(catalog: Catalog, answers: Answer[], subject: string, section: string, n: number): string[] {
  const seen = new Set(answers.map((a) => a.qid));
  const s = catalog.live.find((x) => x.id === subject);
  const list = (s?.bank?.questions ?? []).filter((q) => q.section === section);
  const unseen = list.filter((q) => !seen.has(q.id));
  const rest = list.filter((q) => seen.has(q.id));
  return [...unseen, ...rest].slice(0, n).map((q) => q.id);
}

export function sectionSpec(catalog: Catalog, answers: Answer[], subject: string, section: string, sectionName: string, n: number): SessionSpec {
  return { kind: 'daily', mode: 'practice', title: `Practise ${sectionName}`, subject, qids: sectionQids(catalog, answers, subject, section, n) };
}

export function topicSpec(s: Subject, topic: string, topicName: string, n = 5, harder = false): SessionSpec {
  let qids = topicPracticeSet(s, topic, harder ? 30 : n).map((q) => q.id);
  if (harder) {
    const by = (id: string) => s.bank?.questions.find((q) => q.id === id)?.difficulty ?? 2;
    qids = qids.slice().sort((a, b) => by(b) - by(a)).slice(0, n);
  }
  return { kind: 'topic', mode: 'practice', title: harder ? `Harder: ${topicName}` : topicName, subject: s.id, topic, qids };
}

export function diagnosticQids(catalog: Catalog, subject: string, n = 12): string[] {
  return diagnosticSet(catalog, subject, n).map((q) => q.id);
}

/** Days from `now` to a future date, never below zero. */
export function daysLeft(ts: number, now: number): number {
  return Math.max(0, Math.ceil((ts - now) / DAY));
}

/* ---------- Saved question peek ---------- */

export function QuestionPeek({ q, open, onClose }: { q: Question | null; open: boolean; onClose: () => void }) {
  if (!q) return null;
  return (
    <Sheet open={open} onClose={onClose} title="Saved question">
      <div className="stack">
        <p className="peek-stem">{q.stem}</p>
        {q.options.map((o, i) => (
          <div key={i} className={`peek-opt ${i === q.answer ? 'right' : ''}`}>
            <span className="peek-letter">{'ABCD'[i]}</span>
            <span><b>{i === q.answer ? 'Right. ' : ''}</b>{o.text}<br /><span className="muted small">{o.why}</span></span>
          </div>
        ))}
        <div><div className="keyfact">{q.card}</div><div className="source">Source: {q.source}</div></div>
        <Button variant="secondary" block onClick={onClose}>Close</Button>
      </div>
    </Sheet>
  );
}

/* ---------- Small preferences kept on this device (not part of the synced state) ---------- */

const LS_SUBJECT = 'upscbytes_learn_subject';
const LS_TOPIC = 'upscbytes_learn_topic';
export const LEARN_EVENT = 'upscbytes-learn-subject';

export function getLearnSubject(): string | null {
  try { return localStorage.getItem(LS_SUBJECT); } catch { return null; }
}
export function setLearnSubject(id: string) {
  try { localStorage.setItem(LS_SUBJECT, id); window.dispatchEvent(new Event(LEARN_EVENT)); } catch { /* storage unavailable */ }
}
export function getLastTopic(): { subject: string; topic: string } | null {
  try { const v = localStorage.getItem(LS_TOPIC); return v ? JSON.parse(v) : null; } catch { return null; }
}
export function setLastTopic(subject: string, topic: string) {
  try { localStorage.setItem(LS_TOPIC, JSON.stringify({ subject, topic })); } catch { /* storage unavailable */ }
}

/* ---------- Layout bits ---------- */

export function SubjectBar({ r, n }: { r: SubjectReadiness; n: number }) {
  return r.ready ? <RangeBar estimate={r.estimate} low={r.low} high={r.high} compact /> : <Meter value={Math.min(1, n / NOT_READY_N)} tone="marigold" label={`${n} of about ${NOT_READY_N} answers`} />;
}

export function BackBar({ title, onBack }: { title?: string; onBack: () => void }) {
  return (
    <div className="hstack t-back">
      <button className="iconbtn" aria-label="Back" onClick={onBack}><Icon name="back" /></button>
      {title && <span style={{ fontWeight: 700 }}>{title}</span>}
    </div>
  );
}
