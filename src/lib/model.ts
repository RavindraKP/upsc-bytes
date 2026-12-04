import type {
  Answer, AppState, Band, Card, Catalog, Confidence, MockDraft, Question, Reason, SessionGains, SessionKind, SessionLog,
  StudyPlan, Subject, SyllabusMap, TopicStatus
} from './types';
import { BAND_COMPETITIVE, BAND_WITHIN_REACH, DAY, allocate, seeded, shuffle } from './util';
import { checkpointDue, isFairAnswer, checkpointSet, overallReadiness } from './readiness';

export { BAND_COMPETITIVE, BAND_WITHIN_REACH, DAY, seeded };

export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 21];
export const MAX_ACTIVE_CARDS = 50;
/** Practice pays off on average above a 25% chance of being right (+2 / -0.66). */
export const NEED_TARGET = 0.65;

/** Prelims GS Paper I: +2 for a correct answer, -0.66 for a wrong one. */
export function expectedNetMarks(p: number): number {
  return 2.66 * p - 0.66;
}

/** Smoothed accuracy so a handful of answers cannot swing a section figure. */
export function smoothed(correct: number, attempted: number): number {
  return (correct + 2) / (attempted + 4);
}

export function bandFor(accuracy: number): Band {
  if (accuracy >= BAND_COMPETITIVE) return 'competitive';
  if (accuracy >= BAND_WITHIN_REACH) return 'within_reach';
  return 'building';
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
  return { attempted, correct, accuracy: smoothed(correct, attempted), raw: attempted ? correct / attempted : null };
}

function subjectOf(subject: Subject): Question[] {
  return subject.bank?.questions ?? [];
}

export function questionIndex(subject: Subject): Record<string, Question> {
  return Object.fromEntries(subjectOf(subject).map((q) => [q.id, q]));
}

/** Per-section stats for one subject. */
export function sectionStats(subject: Subject, answers: Answer[]): Record<string, Stat> {
  const byId = questionIndex(subject);
  const out: Record<string, Stat> = {};
  for (const s of subject.bank?.sections ?? []) {
    out[s.id] = stat(attemptedAnswers(answers).filter((a) => byId[a.qid]?.section === s.id));
  }
  return out;
}

/** Per-subject stats across the catalog. */
export function subjectStats(catalog: Catalog, answers: Answer[]): Record<string, Stat> {
  const out: Record<string, Stat> = {};
  for (const s of catalog.live) {
    const ids = new Set(subjectOf(s).map((q) => q.id));
    out[s.id] = stat(attemptedAnswers(answers).filter((a) => ids.has(a.qid)));
  }
  return out;
}

/** Per-pattern stats across the catalog (patterns share ids between subjects). */
export function patternStats(catalog: Catalog, answers: Answer[]): Record<string, Stat> {
  const groups: Record<string, Answer[]> = {};
  for (const a of attemptedAnswers(answers)) {
    const p = catalog.byId[a.qid]?.pattern;
    if (p) (groups[p] ||= []).push(a);
  }
  const ids = new Set(catalog.live.flatMap((s) => (s.bank?.patterns ?? []).map((p) => p.id)));
  return Object.fromEntries([...ids].map((id) => [id, stat(groups[id] ?? [])]));
}

export function confidenceStats(answers: Answer[]): Record<Confidence, Stat> {
  const att = attemptedAnswers(answers);
  return {
    sure: stat(att.filter((a) => a.confidence === 'sure')),
    fairly: stat(att.filter((a) => a.confidence === 'fairly')),
    guess: stat(att.filter((a) => a.confidence === 'guess'))
  };
}

/* ---------- Rapid answers (L4) ---------- */

/** Below this response time an answer is rapid: 3 s for short items, 5 to 10 s for long statement items by length. */
export function rapidThresholdMs(q: Pick<Question, 'pattern' | 'stem' | 'options'>): number {
  const chars = q.stem.length + q.options.reduce((n, o) => n + o.text.length, 0);
  if (q.pattern === 'single' && chars < 400) return 3000;
  return Math.round(5000 + Math.min(5000, Math.max(0, chars - 200) * 10));
}

export function isRapid(responseMs: number, q: Pick<Question, 'pattern' | 'stem' | 'options'>): boolean {
  return responseMs < rapidThresholdMs(q);
}

/** Returns the answer with `rapid` set from its response time. Rapid answers are not fair evidence. */
export function markRapid(answer: Answer, q: Pick<Question, 'pattern' | 'stem' | 'options'> | undefined): Answer {
  return q && answer.chosen !== null ? { ...answer, rapid: isRapid(answer.timeMs, q) } : answer;
}

/* ---------- Weak-spot cards ---------- */

/** Start (00:00 local time) of the calendar day `days` after the day of `ts`. */
export function startOfLocalDay(ts: number, days = 0): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

/** L1: a card is due at the start of the local day, N days after the mistake. */
export function dueAfterDays(now: number, days: number): number {
  return startOfLocalDay(now, days);
}

export function onWrongAnswer(cards: Record<string, Card>, qid: string, now: number): Record<string, Card> {
  const due = dueAfterDays(now, REVIEW_INTERVALS_DAYS[0]);
  const existing = cards[qid];
  const card: Card = existing
    ? { ...existing, step: 0, due, misses: existing.misses + 1, graduated: false }
    : { qid, step: 0, due, misses: 1, reason: null, created: now, graduated: false };
  return { ...cards, [qid]: card };
}

/**
 * Records a recall. With `opts.early` (L8, "Revise early") the cards are returned unchanged:
 * an early review never moves a card date.
 */
export function onCardRecall(cards: Record<string, Card>, qid: string, correct: boolean, now: number, opts: { early?: boolean } = {}): Record<string, Card> {
  const c = cards[qid];
  if (!c || opts.early) return cards;
  if (!correct) return { ...cards, [qid]: { ...c, step: 0, due: dueAfterDays(now, REVIEW_INTERVALS_DAYS[0]), misses: c.misses + 1 } };
  const next = c.step + 1;
  if (next >= REVIEW_INTERVALS_DAYS.length) return { ...cards, [qid]: { ...c, graduated: true } };
  return { ...cards, [qid]: { ...c, step: next, due: dueAfterDays(now, REVIEW_INTERVALS_DAYS[next]) } };
}

export function setReason(cards: Record<string, Card>, qid: string, reason: Reason): Record<string, Card> {
  const c = cards[qid];
  return c ? { ...cards, [qid]: { ...c, reason } } : cards;
}

/** Overall weight of a question's section: subject weight x section weight. */
function sectionWeightOf(catalog: Catalog, q: Question): number {
  const s = catalog.live.find((x) => x.id === q.subject);
  const sec = s?.bank?.sections.find((x) => x.id === q.section);
  return (s?.weight ?? 0) * (sec?.weight ?? 0);
}

/** Active cards (optionally of one subject), highest priority first, capped at MAX_ACTIVE_CARDS. */
export function activeCards(catalog: Catalog, cards: Record<string, Card>, subject?: string): Card[] {
  return Object.values(cards)
    .filter((c) => {
      const q = catalog.byId[c.qid];
      return !c.graduated && !!q && (!subject || q.subject === subject);
    })
    .sort((a, b) => b.misses * sectionWeightOf(catalog, catalog.byId[b.qid]) - a.misses * sectionWeightOf(catalog, catalog.byId[a.qid]))
    .slice(0, MAX_ACTIVE_CARDS);
}

export function dueCards(catalog: Catalog, cards: Record<string, Card>, now: number, subject?: string): Card[] {
  return activeCards(catalog, cards, subject)
    .filter((c) => c.due <= now)
    .sort((a, b) => a.due - b.due);
}

/** Due cards with confident mistakes first: errors made while "Sure" are corrected especially well. */
export function prioritisedDueCards(catalog: Catalog, cards: Record<string, Card>, answers: Answer[], now: number, subject?: string): Card[] {
  const lastWrongConf: Record<string, string | null> = {};
  for (const a of answers) if (a.chosen !== null && !a.correct) lastWrongConf[a.qid] = a.confidence;
  return dueCards(catalog, cards, now, subject).sort((a, b) => {
    const sa = lastWrongConf[a.qid] === 'sure' ? 0 : 1;
    const sb = lastWrongConf[b.qid] === 'sure' ? 0 : 1;
    return sa - sb || a.due - b.due;
  });
}

/** L3: at most this many cards are offered for revision in one day. */
export const DAILY_REVISION_CAP = 15;

export interface RevisionQueue {
  cards: Card[]; // today's cards, confident mistakes first, at most DAILY_REVISION_CAP
  total: number; // all cards due
  later: number; // due cards that move to tomorrow; never shown as "overdue"
}

export function revisionQueue(catalog: Catalog, cards: Record<string, Card>, answers: Answer[], now: number, subject?: string, cap = DAILY_REVISION_CAP): RevisionQueue {
  const all = prioritisedDueCards(catalog, cards, answers, now, subject);
  return { cards: all.slice(0, cap), total: all.length, later: Math.max(0, all.length - cap) };
}

/** L8: "Revise early". Active cards not yet due, soonest first. Run them in mode `review` with `onCardRecall(..., { early: true })`. */
export function reviseEarlySet(catalog: Catalog, state: Pick<AppState, 'cards'>, n = DAILY_REVISION_CAP, subject?: string, now: number = Date.now()): Question[] {
  return activeCards(catalog, state.cards, subject)
    .filter((c) => c.due > now)
    .sort((a, b) => a.due - b.due)
    .slice(0, n)
    .map((c) => catalog.byId[c.qid]);
}

export function isConfidentMistake(answers: Answer[], qid: string): boolean {
  for (let i = answers.length - 1; i >= 0; i--) {
    const a = answers[i];
    if (a.qid === qid && a.chosen !== null && !a.correct) return a.confidence === 'sure';
  }
  return false;
}

/* ---------- Choosing questions ---------- */

/** Picks `k` questions from a pool, rotating through difficulty 2, 1, 3 so a short set is mixed. */
function mixedDifficulty(pool: Question[], k: number, rand: () => number): Question[] {
  const lanes = [2, 1, 3].map((d) => shuffle(pool.filter((q) => q.difficulty === d), rand));
  const rest = shuffle(pool.filter((q) => ![1, 2, 3].includes(q.difficulty)), rand);
  const out: Question[] = [];
  for (let i = 0; out.length < k && i < pool.length + 3; i++) {
    const lane = lanes[i % 3];
    if (lane.length) out.push(lane.shift()!);
    else if (lanes.every((l) => l.length === 0) && rest.length) out.push(rest.shift()!);
  }
  return out.slice(0, k);
}

/** A short check for one subject, spread across its sections by weight. */
export function diagnosticSet(catalog: Catalog, subjectId: string, n = 12, rand: () => number = Math.random): Question[] {
  const subject = catalog.subjects.find((s) => s.id === subjectId);
  if (!subject?.bank) return [];
  const secs = subject.bank.sections;
  const seats = allocate(
    Object.fromEntries(secs.map((s) => [s.id, s.weight])),
    Object.fromEntries(secs.map((s) => [s.id, subject.bank!.questions.filter((q) => q.section === s.id).length])),
    n
  );
  const out = secs.flatMap((s) => mixedDifficulty(subject.bank!.questions.filter((q) => q.section === s.id), seats[s.id], rand));
  return shuffle(out, rand);
}

/**
 * A mock paper: unseen questions first, split across subjects by subject weight,
 * limited by what each bank holds. Seen questions are used only if the unseen ones run out.
 */
export function mockSet(catalog: Catalog, answers: Answer[], focusSubjects: string[], n = 100, rand: () => number = Math.random): Question[] {
  const seen = new Set(answers.map((a) => a.qid));
  let subjects = catalog.live.filter((s) => s.weight > 0 && (focusSubjects.length === 0 || focusSubjects.includes(s.id)));
  if (subjects.length === 0) subjects = catalog.live.filter((s) => s.weight > 0);
  const weights = Object.fromEntries(subjects.map((s) => [s.id, s.weight]));
  const unseen = Object.fromEntries(subjects.map((s) => [s.id, shuffle(subjectOf(s).filter((q) => !seen.has(q.id)), rand)]));
  const old = Object.fromEntries(subjects.map((s) => [s.id, shuffle(subjectOf(s).filter((q) => seen.has(q.id)), rand)]));
  const first = allocate(weights, Object.fromEntries(subjects.map((s) => [s.id, unseen[s.id].length])), n);
  const picked: Question[] = [];
  for (const s of subjects) picked.push(...unseen[s.id].slice(0, first[s.id]));
  if (picked.length < n) {
    const second = allocate(weights, Object.fromEntries(subjects.map((s) => [s.id, old[s.id].length])), n - picked.length);
    for (const s of subjects) picked.push(...old[s.id].slice(0, second[s.id]));
  }
  return shuffle(picked, rand);
}

export const SESSION_SIZE: Record<'daily' | 'quick' | 'deep', { reviews: number; total: number }> = {
  quick: { reviews: 3, total: 5 },
  daily: { reviews: 10, total: 20 },
  deep: { reviews: 10, total: 30 }
};

export interface PracticeOpts {
  subject?: string;
  topic?: string;
  n?: number;
}

/**
 * The question list for a session of the given kind. For daily, quick and deep sessions, due weak-spot
 * cards come first (confident mistakes first), then fresh practice picked by need
 * (overall weight x shortfall), unseen first, avoiding anything answered correctly in the last 3 days,
 * with at most 3 from one section.
 */
export function practiceSet(catalog: Catalog, state: AppState, kind: SessionKind, opts: PracticeOpts = {}, rand: () => number = Math.random, now: number = Date.now()): Question[] {
  const { subject, topic } = opts;
  const subjects = subject ? catalog.live.filter((s) => s.id === subject) : catalog.live;
  switch (kind) {
    case 'check':
      return subject ? diagnosticSet(catalog, subject, opts.n ?? 12, rand) : [];
    case 'checkpoint':
      return checkpointSet(catalog, state.answers, subject ? [subject] : state.focusSubjects.length ? state.focusSubjects : catalog.live.map((s) => s.id), opts.n ?? 15, rand);
    case 'mock':
      return mockSet(catalog, state.answers, state.focusSubjects, opts.n ?? 100, rand);
    case 'saved':
      return state.bookmarks.map((id) => catalog.byId[id]).filter((q): q is Question => !!q && (!subject || q.subject === subject)).slice(0, opts.n ?? 50);
    case 'revise':
      return prioritisedDueCards(catalog, state.cards, state.answers, now, subject)
        .map((c) => catalog.byId[c.qid])
        .slice(0, opts.n ?? DAILY_REVISION_CAP);
    case 'topic': {
      const s = subjects.find((x) => x.map && x.map.topics.some((t) => t.id === topic)) ?? subjects[0];
      return s?.map && topic ? topicPracticeSet(s, topic, opts.n ?? 10, rand) : [];
    }
    case 'pattern':
      return topic ? patternSet(catalog, state.answers, topic, opts.n ?? 5, subject) : [];
    default: {
      const size = SESSION_SIZE[kind];
      const total = opts.n ?? size.total;
      const reviews = revisionQueue(catalog, state.cards, state.answers, now, subject).cards
        .slice(0, Math.min(size.reviews, total))
        .map((c) => catalog.byId[c.qid]);
      const taken = new Set(reviews.map((q) => q.id));
      return [...reviews, ...freshPractice(subjects, catalog, state.answers, taken, total - reviews.length, now, rand)];
    }
  }
}

function freshPractice(subjects: Subject[], catalog: Catalog, answers: Answer[], exclude: Set<string>, n: number, now: number, rand: () => number): Question[] {
  if (n <= 0) return [];
  const lastByQ: Record<string, Answer> = {};
  for (const a of answers) lastByQ[a.qid] = a;
  const secStats: Record<string, Record<string, Stat>> = {};
  for (const s of subjects) secStats[s.id] = sectionStats(s, answers);
  const scored = subjects
    .flatMap((s) => subjectOf(s))
    .filter((q) => !exclude.has(q.id))
    .filter((q) => {
      const last = lastByQ[q.id];
      return !(last && last.correct && now - last.ts < 3 * DAY);
    })
    .map((q) => {
      const shortfall = Math.max(0, NEED_TARGET - (secStats[q.subject][q.section]?.accuracy ?? 0.5));
      const need = sectionWeightOf(catalog, q) * (shortfall + 0.05);
      const last = lastByQ[q.id];
      const novelty = !last ? 1 : last.correct ? 0.2 : 0.7;
      return { q, score: need * (0.5 + novelty) + rand() * need * 0.05 };
    })
    .sort((a, b) => b.score - a.score);
  const perSection: Record<string, number> = {};
  const out: Question[] = [];
  for (const { q } of scored) {
    if (out.length >= n) break;
    const key = q.subject + ':' + q.section;
    if ((perSection[key] ?? 0) >= 3) continue;
    perSection[key] = (perSection[key] ?? 0) + 1;
    out.push(q);
  }
  return out;
}

export function shuffledOrder(len: number, rand: () => number = Math.random): number[] {
  return shuffle(Array.from({ length: len }, (_, i) => i), rand);
}

export function daysUntil(dateIso: string, now: number): number {
  const d = new Date(dateIso + 'T00:00:00+05:30').getTime();
  return Math.max(0, Math.ceil((d - now) / DAY));
}

export function nextState(state: AppState, patch: Partial<AppState>): AppState {
  return { ...state, ...patch };
}

/** Questions of one pattern for a drill: unseen first, then previously wrong. */
export function patternSet(catalog: Catalog, answers: Answer[], pattern: string, n = 5, subject?: string): Question[] {
  const last: Record<string, Answer> = {};
  for (const a of answers) last[a.qid] = a;
  const rank = (q: Question) => (!last[q.id] ? 0 : last[q.id].correct ? 2 : 1);
  return catalog.questions
    .filter((q) => q.pattern === pattern && (!subject || q.subject === subject))
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, n);
}

/* ---------- Syllabus map ---------- */

export interface TopicState {
  status: TopicStatus;
  questions: number;
  attempted: number;
  correct: number;
  accuracy: number | null;
  activeCards: number;
}

/** Neighbours of a topic in the syllabus map (undirected links). */
export function neighbours(map: SyllabusMap, topicId: string): string[] {
  const out = new Set<string>();
  for (const [a, b] of map.links) {
    if (a === topicId) out.add(b);
    if (b === topicId) out.add(a);
  }
  return [...out];
}

/**
 * Status of each topic in a subject's map from the student's own answers and weak-spot cards.
 * Topic-level smoothing is lighter, (c + 1) / (n + 2), because each topic has few questions.
 */
export function topicStates(subject: Subject, answers: Answer[], cards: Record<string, Card>): Record<string, TopicState> {
  const out: Record<string, TopicState> = {};
  if (!subject.map) return out;
  const all = subjectOf(subject);
  for (const t of subject.map.topics) {
    const ids = new Set(all.filter((q) => q.mapTopic === t.id).map((q) => q.id));
    const att = answers.filter((a) => ids.has(a.qid) && a.chosen !== null);
    const correct = att.filter((a) => a.correct).length;
    const active = Object.values(cards).filter((c) => !c.graduated && ids.has(c.qid)).length;
    const distinct = new Set(att.map((a) => a.qid)).size;
    const acc = att.length ? (correct + 1) / (att.length + 2) : null;
    let status: TopicStatus;
    if (ids.size === 0) status = 'empty';
    else if (att.length === 0 && active === 0) status = 'none';
    else if (active > 0 || (acc !== null && acc < 0.5)) status = 'weak';
    else if (acc !== null && distinct >= 3 && correct / att.length >= 0.7) status = 'strong';
    else status = 'learning';
    out[t.id] = { status, questions: ids.size, attempted: att.length, correct, accuracy: att.length ? correct / att.length : null, activeCards: active };
  }
  return out;
}

/** Questions for a topic first, then its linked topics: the graph decides what to practise together. */
export function topicPracticeSet(subject: Subject, topicId: string, n = 10, rand: () => number = Math.random): Question[] {
  const map = subject.map;
  const all = subjectOf(subject);
  if (!map) return [];
  const linked = neighbours(map, topicId);
  const own = shuffle(all.filter((q) => q.mapTopic === topicId), rand);
  const near = shuffle(all.filter((q) => linked.includes(q.mapTopic)), rand);
  let out = [...own, ...near];
  // Thin topics are topped up with questions from the same section, so a session is never trivially short.
  if (out.length < 5) {
    const section = map.topics.find((t) => t.id === topicId)?.section;
    const used = new Set(out.map((q) => q.id));
    out = [...out, ...shuffle(all.filter((q) => q.section === section && !used.has(q.id)), rand)];
  }
  return out.slice(0, n);
}

/* ---------- Gains, streaks, trends ---------- */

export function computeGains(
  catalog: Catalog,
  before: { answers: Answer[]; cards: Record<string, Card> },
  after: { answers: Answer[]; cards: Record<string, Card> },
  sessionAnswers: Answer[],
  now: number = Date.now()
): SessionGains {
  const attempted = sessionAnswers.filter((a) => a.chosen !== null);
  const correct = attempted.filter((a) => a.correct).length;
  const wrong = attempted.length - correct;
  const reviews = sessionAnswers.filter((a) => a.mode === 'review');
  const graduatedBefore = new Set(Object.values(before.cards).filter((c) => c.graduated).map((c) => c.qid));
  const topicsNowStrong: string[] = [];
  for (const s of catalog.live) {
    if (!s.map) continue;
    const b = topicStates(s, before.answers, before.cards);
    const a = topicStates(s, after.answers, after.cards);
    for (const t of s.map.topics) if (a[t.id].status === 'strong' && b[t.id].status !== 'strong') topicsNowStrong.push(t.name);
  }
  return {
    answered: sessionAnswers.length,
    correct,
    net: Math.round((correct * 2 - wrong * 0.66) * 100) / 100,
    cardsCleared: reviews.filter((a) => a.correct).length,
    cardsGraduated: Object.values(after.cards).filter((c) => c.graduated && !graduatedBefore.has(c.qid)).length,
    newWeakSpots: sessionAnswers.filter((a) => a.mode !== 'review' && a.chosen !== null && !a.correct).length,
    topicsNowStrong,
    trapsSpotted: attempted.filter((a) => a.correct && catalog.byId[a.qid] && catalog.byId[a.qid].pattern !== 'single').length,
    readinessBefore: overallReadiness(catalog, before.answers, now).estimate,
    readinessAfter: overallReadiness(catalog, after.answers, now).estimate
  };
}

function dayKey(ts: number): string {
  // Day boundaries in India Standard Time.
  return new Date(ts + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

/**
 * Consecutive study days ending today (or yesterday, if nothing yet today).
 * Forgiving: one missed day per rolling 7 days does not break the streak.
 */
export function streak(sessions: SessionLog[], now: number): number {
  const days = new Set(sessions.map((s) => dayKey(s.ts)));
  if (days.size === 0) return 0;
  let t = now;
  if (!days.has(dayKey(t))) t -= DAY;
  let count = 0;
  let lastFreeze = -Infinity;
  for (let i = 0; i < 400; i++) {
    const k = dayKey(t - i * DAY);
    if (days.has(k)) {
      count++;
    } else if (i - lastFreeze >= 7 && days.has(dayKey(t - (i + 1) * DAY))) {
      lastFreeze = i; // forgive a single missed day
    } else break;
  }
  return count;
}

/** Minutes of answering per day for the last n days, oldest first. */
export function studyMinutesByDay(answers: Answer[], now: number, n = 14): { day: string; minutes: number }[] {
  const out: { day: string; minutes: number }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const k = dayKey(now - i * DAY);
    const ms = answers.filter((a) => dayKey(a.ts) === k).reduce((s, a) => s + Math.min(a.timeMs, 5 * 60 * 1000), 0);
    out.push({ day: k, minutes: Math.round(ms / 60000) });
  }
  return out;
}

export interface DaysStudied {
  count: number;
  days: boolean[]; // Monday to Sunday
  todayIndex: number; // 0 = Monday
}

/**
 * L5: days from Monday to Sunday (device local time) with a session of at least 3 answers or card reviews.
 * A day counts when a logged session has 3 or more items, or 3 or more answers (reviews included) were given that day.
 * `cards` is accepted for the contract; card reviews are recorded as review-mode answers.
 */
export function daysStudiedThisWeek(sessions: SessionLog[], answers: Answer[], _cards: Record<string, Card>, now: number): DaysStudied {
  const today = new Date(now);
  const todayIndex = (today.getDay() + 6) % 7;
  const monday = startOfLocalDay(now, -todayIndex);
  const days = Array.from({ length: 7 }, () => false);
  const idx = (ts: number) => {
    if (ts < monday) return -1;
    const i = Math.round((startOfLocalDay(ts) - monday) / DAY);
    return i >= 0 && i < 7 ? i : -1;
  };
  const per: number[] = Array.from({ length: 7 }, () => 0);
  for (const a of answers) {
    const i = idx(a.ts);
    if (i >= 0) per[i]++;
  }
  per.forEach((n, i) => { if (n >= 3) days[i] = true; });
  for (const s of sessions) {
    const i = idx(s.ts);
    if (i >= 0 && s.items >= 3) days[i] = true;
  }
  return { count: days.filter(Boolean).length, days, todayIndex };
}

/* ---------- Mock draft persistence (L7) ---------- */

export function startMockDraft(qids: string[], now: number, durationMs: number): MockDraft {
  return { startedAt: now, endsAt: now + durationMs, qids, answers: {}, flags: [], paused: false, remainingMs: null, index: 0 };
}

export function mockTimeLeftMs(d: MockDraft, now: number): number {
  return Math.max(0, d.paused ? d.remainingMs ?? 0 : d.endsAt - now);
}

export function pauseMockDraft(d: MockDraft, now: number): MockDraft {
  return d.paused ? d : { ...d, paused: true, remainingMs: Math.max(0, d.endsAt - now) };
}

export function resumeMockDraft(d: MockDraft, now: number): MockDraft {
  return d.paused ? { ...d, paused: false, endsAt: now + (d.remainingMs ?? 0), remainingMs: null } : d;
}

/** Pure state updaters: store the draft after every change; clear it on submit or discard. */
export function saveMockDraft(state: AppState, draft: MockDraft): AppState {
  return { ...state, mockDraft: draft };
}
export function clearMockDraft(state: AppState): AppState {
  return { ...state, mockDraft: null };
}

export interface PrioritySection {
  subject: string;
  subjectName: string;
  id: string;
  name: string;
  need: number;
  accuracy: number;
}

/** Sections across subjects that most need work: overall weight x shortfall to 65%. */
export function prioritySections(catalog: Catalog, answers: Answer[], n = 3, subjectIds?: string[]): PrioritySection[] {
  const out: PrioritySection[] = [];
  for (const s of catalog.live) {
    if (subjectIds && subjectIds.length && !subjectIds.includes(s.id)) continue;
    const stats = sectionStats(s, answers);
    for (const sec of s.bank?.sections ?? []) {
      const accuracy = stats[sec.id].accuracy;
      out.push({ subject: s.id, subjectName: s.name, id: sec.id, name: sec.name, need: s.weight * sec.weight * Math.max(0, NEED_TARGET - accuracy), accuracy });
    }
  }
  return out.sort((a, b) => b.need - a.need).slice(0, n);
}

/* ---------- The home screen's single recommendation ---------- */

export interface NextAction {
  kind: SessionKind;
  subject?: string;
  title: string;
  reason: string;
  minutes: number;
  learn?: boolean; // L9: the hero opens the Learn tab
}

/** The one thing the home screen leads with, by rule in order. */
export function nextBestAction(state: AppState, catalog: Catalog, now: number): NextAction {
  const hasFair = state.answers.some(isFairAnswer);
  const focus = state.focusSubjects.filter((id) => catalog.live.some((s) => s.id === id));
  const pool = focus.length ? focus : catalog.live.map((s) => s.id);
  if (!hasFair && state.startPath === 'learn') {
    const first = catalog.live.filter((s) => pool.includes(s.id)).sort((a, b) => b.weight - a.weight)[0];
    return { kind: 'topic', subject: first?.id, title: 'Pick a topic to learn', reason: 'Read the key facts first. Questions come when you are ready.', minutes: 10, learn: true };
  }
  if (!hasFair) {
    const first = catalog.live.filter((s) => pool.includes(s.id)).sort((a, b) => b.weight - a.weight)[0];
    return { kind: 'check', subject: first?.id, title: 'Take your first check', reason: 'A short check shows where you stand today.', minutes: 12 };
  }
  if (checkpointDue(state, now)) {
    return { kind: 'checkpoint', title: 'Take your checkpoint', reason: 'It has been two weeks, so fresh questions will show your real progress.', minutes: 15 };
  }
  const due = Math.min(DAILY_REVISION_CAP, dueCards(catalog, state.cards, now).length);
  if (due >= 5) {
    return { kind: 'revise', title: 'Review your weak spots', reason: `${due} mistakes are due for review today.`, minutes: Math.min(15, Math.max(5, Math.round(due * 0.75))) };
  }
  const top = prioritySections(catalog, state.answers, 1, pool)[0];
  return {
    kind: 'daily',
    subject: top?.subject,
    title: top ? `Practice ${top.subjectName}` : "Today's practice",
    reason: top ? `${top.name} is where practice will help you most right now.` : "A mixed set keeps your progress moving.",
    minutes: state.plan.minutes
  };
}

/** A daily calendar reminder (.ics) for the student's chosen time and place. */
export function reminderIcs(plan: StudyPlan, examDate: string): string {
  const [hh, mm] = plan.time.split(':').map(Number);
  const start = new Date();
  start.setHours(hh, mm, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  const fmt = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const end = new Date(start.getTime() + plan.minutes * 60000);
  const until = examDate.replace(/-/g, '') + 'T235900';
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//UPSC Bytes//EN', 'BEGIN:VEVENT',
    `UID:upscbytes-${Date.now()}@upscbytes`, `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`,
    `RRULE:FREQ=DAILY;UNTIL=${until}`,
    `SUMMARY:UPSC Bytes session (${plan.minutes} min)`,
    plan.place ? `LOCATION:${plan.place.replace(/[,;\n]/g, ' ')}` : '',
    "DESCRIPTION:Open UPSC Bytes and start today's session.",
    'END:VEVENT', 'END:VCALENDAR'
  ].filter(Boolean).join('\r\n');
}
