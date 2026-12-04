/**
 * Readiness model: a one-parameter item response model fitted per subject, then combined by subject weight.
 *
 * P(correct) = 0.25 + 0.75 * sigmoid(theta - b), where 0.25 is the guessing floor and b is -0.8, 0, +0.8
 * for difficulty 1, 2, 3. theta has a normal prior; the estimate is the MAP value (Fisher scoring).
 * Evidence is down-weighted with a 21-day half-life. The reported estimate is the expected accuracy on a
 * question of "UPSC level" difficulty (b = 0). Bands are shown only when the estimate is precise enough.
 */
import type { Answer, AppState, Band, Catalog, Question, Subject } from './types';
import { BAND_COMPETITIVE, BAND_WITHIN_REACH, DAY, allocate, shuffle } from './util';

export const GUESS_FLOOR = 0.25;
export const HALF_LIFE_DAYS = 21;
export const Z80 = 1.2816;
export const Z95 = 1.96;
export const DIFFICULTY_B: Record<number, number> = { 1: -0.8, 2: 0, 3: 0.8 };
/** theta whose expected accuracy at b = 0 is 50%: ln((0.5 - 0.25) / 0.5). */
export const PRIOR_MEAN = Math.log((0.5 - GUESS_FLOOR) / 0.5);
export const PRIOR_VAR = 1;
/** Slope of accuracy with respect to theta where accuracy is 50% (b = 0). */
export const SLOPE_AT_HALF = 0.75 * (1 / 3) * (2 / 3);
/** A band is shown only when the 80% range is no wider than 24 points around 50%. */
export const MAX_SE = 0.24 / (2 * Z80 * SLOPE_AT_HALF);
/** Share of GS Paper I that overall readiness needs before it is shown (one full subject). */
export const MIN_COVERAGE = 0.15;
export const FAIR_MODES: ReadonlySet<string> = new Set(['diagnostic', 'practice', 'checkpoint', 'mock']);

/** A fair answer: answered, in a fair mode, and not rapid (L4). */
export function isFairAnswer(a: Pick<Answer, 'chosen' | 'mode' | 'rapid'>): boolean {
  return a.chosen !== null && FAIR_MODES.has(a.mode) && a.rapid !== true;
}

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** Expected accuracy at difficulty offset b for ability theta. */
export function prob(theta: number, b = 0): number {
  return GUESS_FLOOR + (1 - GUESS_FLOOR) * sigmoid(theta - b);
}

export function bandOf(accuracy: number): Band {
  if (accuracy >= BAND_COMPETITIVE) return 'competitive';
  if (accuracy >= BAND_WITHIN_REACH) return 'within_reach';
  return 'building';
}

export interface FairItem {
  qid: string;
  subject: string;
  correct: boolean;
  difficulty: number;
  ts: number;
}

/**
 * Fair evidence: the first attempt at each question, in diagnostic, practice, checkpoint or mock mode,
 * never skipped, never a review. Only answers at or before `until` count.
 */
export function fairItems(catalog: Catalog, answers: Answer[], until = Infinity): FairItem[] {
  const sorted = answers.filter((a) => a.ts <= until).sort((a, b) => a.ts - b.ts);
  const seen = new Set<string>();
  const out: FairItem[] = [];
  for (const a of sorted) {
    if (seen.has(a.qid)) continue;
    seen.add(a.qid);
    if (!isFairAnswer(a)) continue;
    const q = catalog.byId[a.qid];
    if (!q) continue;
    out.push({ qid: a.qid, subject: q.subject, correct: a.correct, difficulty: q.difficulty, ts: a.ts });
  }
  return out;
}

export interface Fit {
  n: number;
  theta: number;
  se: number;
}

/** MAP estimate of theta and its standard error from weighted fair items (Fisher scoring). */
export function fitTheta(items: FairItem[], now: number): Fit {
  const rows = items.map((it) => ({
    b: DIFFICULTY_B[it.difficulty] ?? 0,
    y: it.correct ? 1 : 0,
    w: Math.pow(0.5, Math.max(0, now - it.ts) / (HALF_LIFE_DAYS * DAY))
  }));
  let theta = PRIOR_MEAN;
  let info = 1 / PRIOR_VAR;
  for (let iter = 0; iter < 50; iter++) {
    let grad = -(theta - PRIOR_MEAN) / PRIOR_VAR;
    info = 1 / PRIOR_VAR;
    for (const r of rows) {
      const s = sigmoid(theta - r.b);
      const p = GUESS_FLOOR + (1 - GUESS_FLOOR) * s;
      const dp = (1 - GUESS_FLOOR) * s * (1 - s);
      grad += (r.w * (r.y - p) * dp) / (p * (1 - p));
      info += (r.w * dp * dp) / (p * (1 - p));
    }
    const step = clamp(grad / info, -1, 1);
    theta += step;
    if (Math.abs(step) < 1e-9) break;
  }
  // Information at the final theta.
  info = 1 / PRIOR_VAR;
  for (const r of rows) {
    const s = sigmoid(theta - r.b);
    const p = GUESS_FLOOR + (1 - GUESS_FLOOR) * s;
    const dp = (1 - GUESS_FLOOR) * s * (1 - s);
    info += (r.w * dp * dp) / (p * (1 - p));
  }
  return { n: items.length, theta, se: 1 / Math.sqrt(info) };
}

export interface SubjectReadiness {
  subject: string;
  n: number;
  theta: number;
  se: number;
  estimate: number;
  low: number;
  high: number;
  ready: boolean;
  band: Band | null;
  straddle: [Band, Band] | null;
}

function summarise(subject: string, fit: Fit): SubjectReadiness {
  const estimate = prob(fit.theta);
  const low = prob(fit.theta - Z80 * fit.se);
  const high = prob(fit.theta + Z80 * fit.se);
  const ready = fit.n > 0 && fit.se <= MAX_SE;
  const bl = bandOf(low);
  const bh = bandOf(high);
  return {
    subject,
    n: fit.n,
    theta: fit.theta,
    se: fit.se,
    estimate,
    low,
    high,
    ready,
    band: ready ? bandOf(estimate) : null,
    straddle: ready && bl !== bh ? [bl, bh] : null
  };
}

export function subjectReadiness(catalog: Catalog, answers: Answer[], subjectId: string, now: number): SubjectReadiness {
  const items = fairItems(catalog, answers, now).filter((i) => i.subject === subjectId);
  return summarise(subjectId, fitTheta(items, now));
}

export interface OverallReadiness {
  estimate: number;
  se: number;
  low: number;
  high: number;
  ready: boolean;
  band: Band | null;
  straddle: [Band, Band] | null;
  coverage: number;
  subjects: SubjectReadiness[];
}

/** Overall readiness: ready subjects combined by weight, uncertainty by the delta method. */
export function overallReadiness(catalog: Catalog, answers: Answer[], now: number, until = now): OverallReadiness {
  const items = fairItems(catalog, answers, until);
  const subjects = catalog.live
    .filter((s) => s.weight > 0)
    .map((s) => ({ s, r: summarise(s.id, fitTheta(items.filter((i) => i.subject === s.id), now)) }));
  const readyOnes = subjects.filter((x) => x.r.ready);
  const coverage = readyOnes.reduce((t, x) => t + x.s.weight, 0);
  // With nothing ready yet, still give a number (the prior-weighted mean) but never a band.
  const used = readyOnes.length ? readyOnes : subjects;
  const wTotal = used.reduce((t, x) => t + x.s.weight, 0);
  let estimate = GUESS_FLOOR + (1 - GUESS_FLOOR) * sigmoid(PRIOR_MEAN);
  let variance = 0;
  if (wTotal > 0) {
    estimate = used.reduce((t, x) => t + x.s.weight * x.r.estimate, 0) / wTotal;
    for (const { s, r } of used) {
      const slope = (1 - GUESS_FLOOR) * sigmoid(r.theta) * (1 - sigmoid(r.theta));
      variance += Math.pow((s.weight / wTotal) * slope * r.se, 2);
    }
  }
  const se = Math.sqrt(variance);
  const low = clamp(estimate - Z80 * se, 0, 1);
  const high = clamp(estimate + Z80 * se, 0, 1);
  const ready = coverage >= MIN_COVERAGE && readyOnes.length > 0;
  const bl = bandOf(low);
  const bh = bandOf(high);
  return {
    estimate, se, low, high, ready,
    band: ready ? bandOf(estimate) : null,
    straddle: ready && bl !== bh ? [bl, bh] : null,
    coverage,
    subjects: subjects.map((x) => x.r)
  };
}

export interface Change {
  before: number;
  after: number;
  delta: number;
  real: boolean;
}

/**
 * Estimate now against the estimate from evidence up to `days` ago (weights measured from that date).
 * `real` means the move is larger than the noise (95%). Null when either point is not ready.
 */
export function changeOver(catalog: Catalog, answers: Answer[], now: number, days = 28, subjectId?: string): Change | null {
  const then = now - days * DAY;
  if (subjectId) {
    const a = subjectReadiness(catalog, answers, subjectId, now);
    const items = fairItems(catalog, answers, then).filter((i) => i.subject === subjectId);
    const b = summarise(subjectId, fitTheta(items, then));
    if (!a.ready || !b.ready) return null;
    return {
      before: b.estimate,
      after: a.estimate,
      delta: a.estimate - b.estimate,
      real: Math.abs(a.theta - b.theta) > Z95 * Math.sqrt(a.se ** 2 + b.se ** 2)
    };
  }
  const a = overallReadiness(catalog, answers, now);
  const b = overallReadiness(catalog, answers, then, then);
  if (!a.ready || !b.ready) return null;
  return {
    before: b.estimate,
    after: a.estimate,
    delta: a.estimate - b.estimate,
    real: Math.abs(a.estimate - b.estimate) > Z95 * Math.sqrt(a.se ** 2 + b.se ** 2)
  };
}

export interface LikeWithLike {
  difficulty: number;
  recent: { n: number; accuracy: number };
  previous: { n: number; accuracy: number };
  delta: number;
}

/** Accuracy by difficulty, last 14 days against the 14 before, only where both windows have 5 or more answers. */
export function likeWithLike(catalog: Catalog, answers: Answer[], now: number): LikeWithLike[] {
  const items = fairItems(catalog, answers, now);
  const out: LikeWithLike[] = [];
  for (const d of [1, 2, 3]) {
    const pick = (from: number, to: number) => {
      const list = items.filter((i) => i.difficulty === d && i.ts > now - from * DAY && i.ts <= now - to * DAY);
      return { n: list.length, accuracy: list.length ? list.filter((i) => i.correct).length / list.length : 0 };
    };
    const recent = pick(14, 0);
    const previous = pick(28, 14);
    if (recent.n >= 5 && previous.n >= 5) out.push({ difficulty: d, recent, previous, delta: recent.accuracy - previous.accuracy });
  }
  return out;
}

/** True when the student has fair evidence and 14 days have passed since the last checkpoint (or first answer). */
export function checkpointDue(state: Pick<AppState, 'answers' | 'checkpoints'>, now: number): boolean {
  const fair = state.answers.filter(isFairAnswer);
  if (fair.length === 0) return false;
  const last = state.checkpoints.length ? Math.max(...state.checkpoints.map((c) => c.ts)) : Math.min(...fair.map((a) => a.ts));
  return now - last >= 14 * DAY;
}

/** Unseen questions for a checkpoint, spread across subjects and then sections by weight. */
export function checkpointSet(
  catalog: Catalog,
  answers: Answer[],
  subjectIds: string[],
  n = 15,
  rand: () => number = Math.random
): Question[] {
  const seen = new Set(answers.map((a) => a.qid));
  const subjects: Subject[] = catalog.live.filter((s) => subjectIds.includes(s.id));
  const unseenBySubject: Record<string, Question[]> = {};
  for (const s of subjects) unseenBySubject[s.id] = s.bank!.questions.filter((q) => !seen.has(q.id));
  const subjectSeats = allocate(
    Object.fromEntries(subjects.map((s) => [s.id, s.weight])),
    Object.fromEntries(subjects.map((s) => [s.id, unseenBySubject[s.id].length])),
    n
  );
  const out: Question[] = [];
  for (const s of subjects) {
    const pool = unseenBySubject[s.id];
    const secs = s.bank!.sections;
    const seats = allocate(
      Object.fromEntries(secs.map((x) => [x.id, x.weight])),
      Object.fromEntries(secs.map((x) => [x.id, pool.filter((q) => q.section === x.id).length])),
      subjectSeats[s.id]
    );
    for (const x of secs) out.push(...shuffle(pool.filter((q) => q.section === x.id), rand).slice(0, seats[x.id]));
  }
  return shuffle(out, rand);
}
