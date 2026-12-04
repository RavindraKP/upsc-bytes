/* Pure helpers for the question player and result screens. No React, no clock: easy to test. */
import type { Answer, Card, Confidence, MockDraft, Question, TrapId } from '../lib/types';

export const MARK_RIGHT = 2;
export const MARK_WRONG = -0.66;
export const BREAK_EVEN = 0.25;
/** Seconds allowed per question in a mock (120 minutes for 100 questions is 72 seconds each). */
export const MOCK_SECONDS_PER_QUESTION = 72;

/* ---------- Marks ---------- */

export function marksFor(chosen: number | null, correct: boolean): number {
  if (chosen === null) return 0;
  return correct ? MARK_RIGHT : MARK_WRONG;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Net marks for a set of answers: +2 right, -0.66 wrong, 0 skipped. */
export function netMarks(answers: Pick<Answer, 'chosen' | 'correct'>[]): number {
  return round2(answers.reduce((t, a) => t + marksFor(a.chosen, a.correct), 0));
}

/** "+2" or "-0.66" with a plain hyphen, as the spec writes it. */
export function signedMarks(n: number): string {
  const v = round2(n);
  if (v > 0) return `+${v}`;
  return String(v);
}

export type Verdict = 'correct' | 'wrong' | 'skipped';

export function verdictOf(chosen: number | null, correct: boolean): Verdict {
  return chosen === null ? 'skipped' : correct ? 'correct' : 'wrong';
}

export function verdictLine(v: Verdict): string {
  if (v === 'correct') return `Correct. ${signedMarks(MARK_RIGHT)} marks`;
  if (v === 'wrong') return `Not quite. ${signedMarks(MARK_WRONG)} marks`;
  return 'Skipped. No marks.';
}

/* ---------- One question's pick state ---------- */

export interface PickState {
  chosen: number | null;
  eliminated: number[];
  changes: number;
  confidence: Confidence | null;
}

export const emptyPick: PickState = { chosen: null, eliminated: [], changes: 0, confidence: null };

/** Choose an option. A struck-out option cannot be chosen. Changing an earlier choice adds one change. */
export function choose(p: PickState, i: number): PickState {
  if (p.eliminated.includes(i) || p.chosen === i) return p;
  return { ...p, chosen: i, changes: p.chosen === null ? p.changes : p.changes + 1 };
}

/** Strike an option out, or restore it. Striking out the chosen option clears the choice and the confidence. */
export function toggleRule(p: PickState, i: number): PickState {
  if (p.eliminated.includes(i)) return { ...p, eliminated: p.eliminated.filter((x) => x !== i) };
  const eliminated = [...p.eliminated, i].sort();
  return p.chosen === i ? { ...p, eliminated, chosen: null, confidence: null } : { ...p, eliminated };
}

export function setConfidence(p: PickState, c: Confidence): PickState {
  return p.chosen === null ? p : { ...p, confidence: c };
}

export function clearPick(p: PickState): PickState {
  return { ...p, chosen: null, confidence: null };
}

/** What the pinned button says and whether it can be pressed. */
export function checkLabel(p: PickState, last = false): { label: string; ready: boolean } {
  if (p.chosen === null) return { label: 'Choose an answer', ready: false };
  if (p.confidence === null) return { label: 'Choose how sure you are', ready: false };
  return { label: last ? 'Check' : 'Check', ready: true };
}

/** Keyboard shortcuts on desktop: 1 to 4 choose, S, F, G set confidence, Enter is the main button. */
export function keyAction(key: string): { type: 'choose'; index: number } | { type: 'confidence'; value: Confidence } | { type: 'enter' } | null {
  if (key >= '1' && key <= '4') return { type: 'choose', index: Number(key) - 1 };
  const k = key.toLowerCase();
  if (k === 's') return { type: 'confidence', value: 'sure' };
  if (k === 'f') return { type: 'confidence', value: 'fairly' };
  if (k === 'g') return { type: 'confidence', value: 'guess' };
  if (key === 'Enter') return { type: 'enter' };
  return null;
}

/** Display order of options to original indices. Identity unless a shuffled order is given. */
export function displayOrder(len: number, order?: number[]): number[] {
  return order && order.length === len ? order : Array.from({ length: len }, (_, i) => i);
}

export const LETTERS = ['A', 'B', 'C', 'D'];

/* ---------- Result panel ---------- */

/** Should the "Why not the others" list start open? Wrong: yes. Right and Sure: no. Right and unsure: yes. Skipped: yes. */
export function reasonsOpenByDefault(v: Verdict, confidence: Confidence | null): boolean {
  if (v === 'wrong' || v === 'skipped') return true;
  return confidence !== 'sure';
}

/** Options in the order the reasons list shows them: chosen and right first, then the others. */
export function reasonOrder(chosen: number | null, answer: number, len = 4): number[] {
  const first = [chosen, answer].filter((x, i, a): x is number => x !== null && a.indexOf(x) === i);
  const rest = Array.from({ length: len }, (_, i) => i).filter((i) => !first.includes(i));
  return [...first, ...rest];
}

export const TRAP_COPY: Record<TrapId, { name: string; line: string }> = {
  extreme_word: { name: 'extreme word', line: 'Words like always and never are rarely right.' },
  partially_true: { name: 'partly true', line: 'One wrong detail can spoil a mostly right statement.' },
  similar_names: { name: 'similar names', line: 'Look-alike names and numbers are placed side by side on purpose.' },
  chronology: { name: 'chronology', line: 'Dates and order are swapped to test the sequence.' },
  scope_swap: { name: 'scope swap', line: 'The fact is true, but about a different body, level or time.' },
  negation: { name: 'negation', line: 'Words like not and except flip what is being asked.' },
  number_detail: { name: 'number detail', line: 'One digit or count decides the answer.' }
};

export const REASON_CHIPS: { value: 'didnt_know' | 'confused' | 'misread' | 'guessed'; label: string }[] = [
  { value: 'didnt_know', label: 'Did not know' },
  { value: 'confused', label: 'Confused two options' },
  { value: 'misread', label: 'Misread' },
  { value: 'guessed', label: 'Guessed' }
];

export const REPORT_REASONS: { value: 'wrong_answer' | 'unclear' | 'outdated' | 'typo' | 'other'; label: string }[] = [
  { value: 'wrong_answer', label: 'The answer is wrong' },
  { value: 'unclear', label: 'The question is unclear' },
  { value: 'outdated', label: 'The fact is out of date' },
  { value: 'typo', label: 'A typing mistake' },
  { value: 'other', label: 'Something else' }
];

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function weekdayName(ts: number): string {
  return DAY_NAMES[new Date(ts).getDay()];
}

/** Revise-mode panel line for a recalled or missed card. */
export function reviseLine(opts: { recalled: boolean; graduated: boolean; days: number; due: number; early: boolean }): string {
  if (opts.early) return opts.recalled ? 'Recalled. This was extra practice, so the schedule is unchanged.' : 'Not yet. This was extra practice, so the schedule is unchanged.';
  if (!opts.recalled) return 'Not yet. This card is back tomorrow.';
  if (opts.graduated) return 'Recalled for the last time. This card is mastered.';
  return `Recalled. Next review in ${opts.days} ${opts.days === 1 ? 'day' : 'days'}, on ${weekdayName(opts.due)}.`;
}

/** Which step of the memory ladder (1, 3, 7, 21 days) a card is on, for the dots. */
export function ladderState(step: number, graduated: boolean, size = 4): ('done' | 'current' | 'todo')[] {
  return Array.from({ length: size }, (_, i) => (graduated || i < step ? 'done' : i === step ? 'current' : 'todo'));
}

/* ---------- Mock ---------- */

export function mockMinutes(count: number): number {
  return Math.ceil((count * MOCK_SECONDS_PER_QUESTION) / 60);
}

export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** Ink above 10 minutes, marigold from 10 minutes, red from 5 minutes. */
export function timerTone(ms: number): 'ink' | 'marigold' | 'bad' {
  if (ms <= 5 * 60000) return 'bad';
  if (ms <= 10 * 60000) return 'marigold';
  return 'ink';
}

const MARKS_MIN = [30 * 60000, 10 * 60000, 5 * 60000, 60000];
/** A message when the clock crosses 30, 10, 5 or 1 minute remaining between two readings. */
export function timerAnnouncement(prevMs: number, nowMs: number): string | null {
  for (const m of MARKS_MIN) {
    if (prevMs > m && nowMs <= m) return `${m / 60000} ${m === 60000 ? 'minute' : 'minutes'} remaining`;
  }
  return null;
}

/** A paused mock can be resumed for 24 hours; after that it is submitted as it stands. */
export function draftExpired(d: MockDraft, now: number): boolean {
  if (!d.paused) return false;
  const pausedAt = d.endsAt - (d.remainingMs ?? 0);
  return now - pausedAt > 24 * 3600 * 1000;
}

export interface PaletteCounts {
  answered: number;
  flagged: number;
  unanswered: number;
}

export function paletteCounts(d: Pick<MockDraft, 'qids' | 'answers' | 'flags'>): PaletteCounts {
  const answered = d.qids.filter((id) => d.answers[id]?.chosen != null).length;
  return { answered, flagged: d.flags.filter((id) => d.qids.includes(id)).length, unanswered: d.qids.length - answered };
}

export type PaletteFilter = 'all' | 'flagged' | 'unanswered';
export function paletteIndices(d: Pick<MockDraft, 'qids' | 'answers' | 'flags'>, f: PaletteFilter): number[] {
  return d.qids.map((id, i) => ({ id, i })).filter(({ id }) => {
    if (f === 'flagged') return d.flags.includes(id);
    if (f === 'unanswered') return d.answers[id]?.chosen == null;
    return true;
  }).map((x) => x.i);
}

export function paletteCellState(d: Pick<MockDraft, 'qids' | 'answers' | 'flags'>, i: number): 'answered' | 'flagged' | 'open' {
  const id = d.qids[i];
  if (d.flags.includes(id)) return 'flagged';
  return d.answers[id]?.chosen != null ? 'answered' : 'open';
}

export interface MockTally {
  correct: number;
  wrong: number;
  skipped: number;
  net: number;
  max: number;
}

/** Score a mock from its answers. `max` is 2 marks a question. */
export function mockTally(answers: Pick<Answer, 'chosen' | 'correct'>[]): MockTally {
  const correct = answers.filter((a) => a.chosen !== null && a.correct).length;
  const wrong = answers.filter((a) => a.chosen !== null && !a.correct).length;
  return { correct, wrong, skipped: answers.length - correct - wrong, net: netMarks(answers), max: answers.length * MARK_RIGHT };
}

export interface LostMarks {
  subject: string;
  lost: number;
  topSection: string | null;
}

/**
 * Marks lost per subject: 2 for each question not answered right, plus the 0.66 penalty for each wrong one.
 * Returns the `n` subjects that lost the most, each with the section that lost the most inside it.
 */
export function lostMarks(answers: Pick<Answer, 'qid' | 'chosen' | 'correct'>[], byId: Record<string, Pick<Question, 'subject' | 'section'>>, n = 2): LostMarks[] {
  const bySubject: Record<string, number> = {};
  const bySection: Record<string, Record<string, number>> = {};
  for (const a of answers) {
    const q = byId[a.qid];
    if (!q || (a.chosen !== null && a.correct)) continue;
    const lost = a.chosen === null ? MARK_RIGHT : MARK_RIGHT - MARK_WRONG;
    bySubject[q.subject] = (bySubject[q.subject] ?? 0) + lost;
    (bySection[q.subject] ??= {})[q.section] = (bySection[q.subject][q.section] ?? 0) + lost;
  }
  return Object.entries(bySubject)
    .map(([subject, lost]) => {
      const secs = Object.entries(bySection[subject] ?? {}).sort((a, b) => b[1] - a[1]);
      return { subject, lost: round2(lost), topSection: secs.length ? secs[0][0] : null };
    })
    .sort((a, b) => b.lost - a.lost)
    .slice(0, n);
}

export interface GuessInsight {
  n: number;
  right: number;
  rate: number;
  net: number;
  paid: boolean;
}

/** How "Guess" answers did. Null when none were marked Guess. */
export function guessInsight(answers: Pick<Answer, 'chosen' | 'correct' | 'confidence'>[]): GuessInsight | null {
  const g = answers.filter((a) => a.chosen !== null && a.confidence === 'guess');
  if (g.length === 0) return null;
  const right = g.filter((a) => a.correct).length;
  const net = netMarks(g);
  return { n: g.length, right, rate: right / g.length, net, paid: right / g.length >= BREAK_EVEN };
}

export function guessSentence(g: GuessInsight): string {
  const pct = Math.round(g.rate * 100);
  if (g.paid) {
    return `Your Guess answers were right ${pct}% of the time. That is above the break-even of 25%, so attempting them paid about ${signedMarks(Math.round(g.net))} marks.`;
  }
  const saved = Math.max(0, Math.round(-g.net));
  return `Your Guess answers were right ${pct}% of the time, below the break-even of 25%. Skipping pure guesses would have saved about ${saved} marks.`;
}

export interface TimeInsight {
  avgSeconds: number;
  slowestSubject: string | null;
}

/** Average seconds per answered question and the subject with the slowest average. */
export function timeInsight(answers: Pick<Answer, 'qid' | 'timeMs' | 'chosen'>[], byId: Record<string, Pick<Question, 'subject'>>): TimeInsight | null {
  const timed = answers.filter((a) => a.timeMs > 0);
  if (timed.length === 0) return null;
  const per: Record<string, { ms: number; n: number }> = {};
  for (const a of timed) {
    const s = byId[a.qid]?.subject;
    if (!s) continue;
    const p = (per[s] ??= { ms: 0, n: 0 });
    p.ms += a.timeMs;
    p.n += 1;
  }
  const slowest = Object.entries(per).sort((a, b) => b[1].ms / b[1].n - a[1].ms / a[1].n)[0];
  return {
    avgSeconds: Math.round(timed.reduce((t, a) => t + a.timeMs, 0) / timed.length / 1000),
    slowestSubject: slowest ? slowest[0] : null
  };
}

/* ---------- Ranges and marks lines ---------- */

/** Plain-language range, "52 to 61%". */
export function rangeText(low: number, high: number): string {
  return `${Math.round(low * 100)} to ${Math.round(high * 100)}%`;
}

export function bandName(b: 'building' | 'within_reach' | 'competitive' | null): string {
  return b === 'competitive' ? 'Competitive' : b === 'within_reach' ? 'Within reach' : b === 'building' ? 'Building' : '';
}

/** "At this range, attempting 90 questions would score about X to Y of 200." */
export function marksLine(low: number, high: number, expectedNet: (p: number) => number, attempts = 90): string {
  const a = Math.round(expectedNet(low) * attempts);
  const b = Math.round(expectedNet(high) * attempts);
  return `At this range, attempting ${attempts} questions would score about ${Math.min(a, b)} to ${Math.max(a, b)} of 200.`;
}

export interface SectionResult {
  subject: string;
  section: string;
  right: number;
  total: number;
}

/** Weakest sections in a session, lowest accuracy first (ties: more questions first). Needs at least one miss. */
export function weakestSections(answers: Pick<Answer, 'qid' | 'chosen' | 'correct'>[], byId: Record<string, Pick<Question, 'subject' | 'section'>>, n = 2): SectionResult[] {
  const map: Record<string, SectionResult> = {};
  for (const a of answers) {
    const q = byId[a.qid];
    if (!q) continue;
    const key = q.subject + ':' + q.section;
    const r = (map[key] ??= { subject: q.subject, section: q.section, right: 0, total: 0 });
    r.total += 1;
    if (a.chosen !== null && a.correct) r.right += 1;
  }
  return Object.values(map)
    .filter((r) => r.right < r.total)
    .sort((a, b) => a.right / a.total - b.right / b.total || b.total - a.total)
    .slice(0, n);
}

/** Cards that move forward in a revise session: counts of recalled, back tomorrow and mastered. */
export function reviseTally(answers: Pick<Answer, 'qid' | 'chosen' | 'correct'>[], before: Record<string, Card>, after: Record<string, Card>) {
  const attempted = answers.filter((a) => a.chosen !== null);
  const recalled = attempted.filter((a) => a.correct).length;
  const mastered = attempted.filter((a) => a.correct && after[a.qid]?.graduated && !before[a.qid]?.graduated).length;
  return { total: answers.length, recalled, backTomorrow: attempted.length - recalled, mastered };
}

/* ---------- Lessons ---------- */

export interface WalkStep {
  /** The line with its verdict sentence removed. */
  text: string;
  /** True or false when the line holds a verdict the student can guess, else null (a plain reveal). */
  verdict: boolean | null;
  /** Text shown after the reveal. */
  after: string;
}

const VERDICT = /^(True|False|Yes|No|Correct|Wrong)\b/;

/** Splits a worked-example line such as "Statement 2: ... False, and the word was the trap." into a question and a reveal. */
export function parseWalkStep(line: string): WalkStep {
  const sentences = line.match(/[^.]+(?:\.|$)/g)?.map((s) => s.trim()).filter(Boolean) ?? [line];
  const at = sentences.findIndex((s, i) => i > 0 && VERDICT.test(s));
  if (at === -1) return { text: line, verdict: null, after: '' };
  const v = sentences[at].match(VERDICT)![1];
  const rest = sentences[at].replace(VERDICT, '').replace(/^[,.\s]+/, '').trim();
  const tail = [rest, ...sentences.slice(at + 1)].filter(Boolean).join(' ');
  return {
    text: sentences.slice(0, at).join(' '),
    verdict: v === 'True' || v === 'Yes' || v === 'Correct',
    after: tail.replace(/^and\s+/i, '')
  };
}
