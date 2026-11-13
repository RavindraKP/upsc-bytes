import type { Answer, AppState, Band, Bank, Card, Confidence, Question, Reason } from './types';

export const DAY = 24 * 60 * 60 * 1000;
export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 21];
export const MAX_ACTIVE_CARDS = 50;
export const MIN_ANSWERS_FOR_BAND = 20;
export const BAND_COMPETITIVE = 0.65;
export const BAND_WITHIN_REACH = 0.5;

/** Prelims GS Paper I: +2 for a correct answer, -0.66 for a wrong one. */
export function expectedNetMarks(p: number): number {
  return 2.66 * p - 0.66;
}

/** Smoothed accuracy so a handful of answers cannot swing the estimate. */
export function smoothed(correct: number, attempted: number): number {
  return (correct + 2) / (attempted + 4);
}

/** Only answered (not skipped) questions count towards accuracy. */
function attemptedAnswers(answers: Answer[]): Answer[] {
  return answers.filter((a) => a.chosen !== null);
}

export interface Stat {
  attempted: number;
  correct: number;
  accuracy: number; // smoothed
  raw: number | null; // unsmoothed, null if no attempts
}

function stat(list: Answer[]): Stat {
  const attempted = list.length;
  const correct = list.filter((a) => a.correct).length;
  return {
    attempted,
    correct,
    accuracy: smoothed(correct, attempted),
    raw: attempted ? correct / attempted : null
  };
}

export function sectionStats(bank: Bank, answers: Answer[]): Record<string, Stat> {
  const byId = questionIndex(bank);
  const out: Record<string, Stat> = {};
  for (const s of bank.sections) {
    out[s.id] = stat(attemptedAnswers(answers).filter((a) => byId[a.qid]?.section === s.id));
  }
  return out;
}

export function patternStats(bank: Bank, answers: Answer[]): Record<string, Stat> {
  const byId = questionIndex(bank);
  const out: Record<string, Stat> = {};
  for (const p of bank.patterns) {
    out[p.id] = stat(attemptedAnswers(answers).filter((a) => byId[a.qid]?.pattern === p.id));
  }
  return out;
}

export function confidenceStats(answers: Answer[]): Record<Confidence, Stat> {
  const att = attemptedAnswers(answers);
  return {
    sure: stat(att.filter((a) => a.confidence === 'sure')),
    fairly: stat(att.filter((a) => a.confidence === 'fairly')),
    guess: stat(att.filter((a) => a.confidence === 'guess'))
  };
}

/** Section-weighted estimate of accuracy across the subject. */
export function weightedAccuracy(bank: Bank, answers: Answer[]): number {
  const stats = sectionStats(bank, answers);
  const totalW = bank.sections.reduce((s, x) => s + x.weight, 0);
  return bank.sections.reduce((s, x) => s + x.weight * stats[x.id].accuracy, 0) / totalW;
}

export function bandFor(accuracy: number): Band {
  if (accuracy >= BAND_COMPETITIVE) return 'competitive';
  if (accuracy >= BAND_WITHIN_REACH) return 'within_reach';
  return 'building';
}

export interface Readiness {
  ready: boolean;
  needed: number;
  accuracy: number;
  band: Band | null;
}

export function readiness(bank: Bank, answers: Answer[]): Readiness {
  const n = attemptedAnswers(answers).length;
  const accuracy = weightedAccuracy(bank, answers);
  const ready = n >= MIN_ANSWERS_FOR_BAND;
  return { ready, needed: Math.max(0, MIN_ANSWERS_FOR_BAND - n), accuracy, band: ready ? bandFor(accuracy) : null };
}

export function questionIndex(bank: Bank): Record<string, Question> {
  return Object.fromEntries(bank.questions.map((q) => [q.id, q]));
}

/* ---------- Weak-spot cards ---------- */

export function onWrongAnswer(cards: Record<string, Card>, qid: string, now: number): Record<string, Card> {
  const existing = cards[qid];
  const card: Card = existing
    ? { ...existing, step: 0, due: now + DAY, misses: existing.misses + 1, graduated: false }
    : { qid, step: 0, due: now + DAY, misses: 1, reason: null, created: now, graduated: false };
  return { ...cards, [qid]: card };
}

export function onCardRecall(cards: Record<string, Card>, qid: string, correct: boolean, now: number): Record<string, Card> {
  const c = cards[qid];
  if (!c) return cards;
  if (!correct) return { ...cards, [qid]: { ...c, step: 0, due: now + DAY, misses: c.misses + 1 } };
  const next = c.step + 1;
  if (next >= REVIEW_INTERVALS_DAYS.length) return { ...cards, [qid]: { ...c, graduated: true } };
  return { ...cards, [qid]: { ...c, step: next, due: now + REVIEW_INTERVALS_DAYS[next] * DAY } };
}

export function setReason(cards: Record<string, Card>, qid: string, reason: Reason): Record<string, Card> {
  const c = cards[qid];
  return c ? { ...cards, [qid]: { ...c, reason } } : cards;
}

/** Active cards, highest priority first, capped at MAX_ACTIVE_CARDS. */
export function activeCards(bank: Bank, cards: Record<string, Card>): Card[] {
  const byId = questionIndex(bank);
  const w = Object.fromEntries(bank.sections.map((s) => [s.id, s.weight]));
  return Object.values(cards)
    .filter((c) => !c.graduated && byId[c.qid])
    .sort((a, b) => b.misses * (w[byId[b.qid].section] ?? 0) - a.misses * (w[byId[a.qid].section] ?? 0))
    .slice(0, MAX_ACTIVE_CARDS);
}

export function dueCards(bank: Bank, cards: Record<string, Card>, now: number): Card[] {
  return activeCards(bank, cards)
    .filter((c) => c.due <= now)
    .sort((a, b) => a.due - b.due);
}

/* ---------- Choosing questions ---------- */

/** Deterministic pseudo-random in [0,1) so sessions are testable. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

/** One question per section in weight order, then fill to n. */
export function diagnosticSet(bank: Bank, n = 12, rand: () => number = Math.random): Question[] {
  const bySection = bank.sections
    .slice()
    .sort((a, b) => b.weight - a.weight)
    .map((s) => bank.questions.filter((q) => q.section === s.id).sort((a, b) => a.difficulty - b.difficulty || rand() - 0.5));
  const picked: Question[] = [];
  let round = 0;
  while (picked.length < n && bySection.some((l) => l.length > round)) {
    for (const list of bySection) {
      if (picked.length >= n) break;
      if (list[round]) picked.push(list[round]);
    }
    round++;
  }
  return picked;
}

/**
 * Practice questions: priority = section weight x (1 - section accuracy),
 * unseen questions first, then questions last answered wrongly,
 * avoiding anything answered correctly in the last 3 days.
 */
export function practiceSet(
  bank: Bank,
  answers: Answer[],
  exclude: Set<string>,
  n: number,
  now: number,
  rand: () => number = Math.random
): Question[] {
  const stats = sectionStats(bank, answers);
  const lastByQ: Record<string, Answer> = {};
  for (const a of answers) lastByQ[a.qid] = a;
  const scored = bank.questions
    .filter((q) => !exclude.has(q.id))
    .filter((q) => {
      const last = lastByQ[q.id];
      return !(last && last.correct && now - last.ts < 3 * DAY);
    })
    .map((q) => {
      const sec = bank.sections.find((s) => s.id === q.section)!;
      const need = sec.weight * (1 - stats[q.section].accuracy);
      const last = lastByQ[q.id];
      const novelty = !last ? 1 : last.correct ? 0.2 : 0.7;
      return { q, score: need * (0.5 + novelty) + rand() * 0.02 };
    })
    .sort((a, b) => b.score - a.score);
  // Spread across sections: no more than 3 from one section in a session.
  const perSection: Record<string, number> = {};
  const out: Question[] = [];
  for (const { q } of scored) {
    if (out.length >= n) break;
    if ((perSection[q.section] ?? 0) >= 3) continue;
    perSection[q.section] = (perSection[q.section] ?? 0) + 1;
    out.push(q);
  }
  return out;
}

export function shuffledOrder(len: number, rand: () => number = Math.random): number[] {
  const order = Array.from({ length: len }, (_, i) => i);
  for (let i = len - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function daysUntil(dateIso: string, now: number): number {
  const d = new Date(dateIso + 'T00:00:00+05:30').getTime();
  return Math.max(0, Math.ceil((d - now) / DAY));
}

export function nextState(state: AppState, patch: Partial<AppState>): AppState {
  return { ...state, ...patch };
}
