import { describe, expect, it } from 'vitest';
import {
  DAILY_REVISION_CAP, clearMockDraft, daysStudiedThisWeek, markRapid, mockTimeLeftMs, nextBestAction, onCardRecall,
  onWrongAnswer, pauseMockDraft, rapidThresholdMs, resumeMockDraft, reviseEarlySet, revisionQueue, saveMockDraft,
  startMockDraft, startOfLocalDay, topicStates
} from './model';
import { fairItems } from './readiness';
import { emptyState } from './store';
import { resetEventSession, trackEvent } from './events';
import { answer, synthCatalog } from './testkit';
import type { Card } from './types';

const cat = synthCatalog();
const polity = cat.live.find((s) => s.id === 'polity')!;
const qs = polity.bank!.questions;
const local = (y: number, m: number, d: number, h = 0, mi = 0) => new Date(y, m, d, h, mi).getTime();

describe('L1 due at start of local day', () => {
  it('a 10:30 pm mistake is due at 00:00 next day', () => {
    const now = local(2026, 10, 13, 22, 30);
    const c = onWrongAnswer({}, 'a', now);
    expect(c.a.due).toBe(local(2026, 10, 14));
    expect(onCardRecall(c, 'a', true, now).a.due).toBe(local(2026, 10, 16));
    expect(onCardRecall(c, 'a', true, now).a.due).toBe(startOfLocalDay(now, 3));
  });
});

describe('L2 strong needs 3 questions and 70%', () => {
  it('two correct is not strong; three is', () => {
    const t = qs.filter((q) => q.mapTopic === 'm0');
    const mk = (n: number) => t.slice(0, n).map((q, i) => answer(q.id, 'polity', true, 1000 + i));
    expect(topicStates(polity, mk(2), {}).m0.status).toBe('learning');
    expect(topicStates(polity, mk(3), {}).m0.status).toBe('strong');
  });
});

describe('L3 daily revision cap', () => {
  it('offers 15 and moves the rest later', () => {
    const now = local(2026, 10, 13, 9);
    let cards: Record<string, Card> = {};
    for (const q of qs.slice(0, 20)) cards = onWrongAnswer(cards, q.id, now - 3 * 86400000);
    const r = revisionQueue(cat, cards, [], now);
    expect(r.cards.length).toBe(DAILY_REVISION_CAP);
    expect(r.later).toBe(5);
    expect(nextBestAction({ ...emptyState(), startPath: 'check', answers: [answer(qs[30].id, 'polity', true, now - 1000)], cards }, cat, now).reason).toContain('15 mistakes');
  });
});

describe('L4 rapid answers', () => {
  it('flags fast answers and excludes them from fair evidence', () => {
    const q = qs.find((x) => x.pattern === 'single')!;
    expect(rapidThresholdMs(q)).toBe(3000);
    const st = qs.find((x) => x.pattern === 'statements')!;
    const t = rapidThresholdMs(st);
    expect(t).toBeGreaterThanOrEqual(5000);
    expect(t).toBeLessThanOrEqual(10000);
    const fast = markRapid(answer(q.id, 'polity', true, 1, 'practice', { timeMs: 1500 }), q);
    const slow = markRapid(answer(qs[0].id === q.id ? qs[2].id : qs[0].id, 'polity', true, 2, 'practice', { timeMs: 20000 }), cat.byId[qs[0].id === q.id ? qs[2].id : qs[0].id]);
    expect(fast.rapid).toBe(true);
    expect(slow.rapid).toBe(false);
    expect(fairItems(cat, [fast, slow]).length).toBe(1);
  });
});

describe('L5 days studied this week', () => {
  it('counts Monday to Sunday days with 3+ items', () => {
    const now = local(2026, 11, 3, 12); // Thursday 3 Dec 2026
    const sessions: never[] = [];
    const mon = local(2026, 10, 30, 10);
    const s2 = [{ ts: mon, kind: 'daily' as const, items: 5, correct: 3, durationMs: 1 }, { ts: local(2026, 11, 1, 10), kind: 'quick' as const, items: 2, correct: 1, durationMs: 1 }];
    const ans = [0, 1, 2].map((i) => answer(qs[i].id, 'polity', true, local(2026, 11, 2, 9) + i, 'review'));
    const r = daysStudiedThisWeek([...sessions, ...s2], ans, {}, now);
    expect(r.todayIndex).toBe(3);
    expect(r.days).toEqual([true, false, true, false, false, false, false]);
    expect(r.count).toBe(2);
  });
});

describe('L6 track wrapper', () => {
  it('adds session metadata and increments seq', () => {
    resetEventSession();
    let s = trackEvent(emptyState(), 'viewed', 'screen:home');
    s = trackEvent(s, 'started', 'session:daily');
    const [a, b] = s.events.map((e) => e.context!);
    expect(a.session_id).toBe(b.session_id);
    expect([a.seq, b.seq]).toEqual([1, 2]);
    expect(typeof a.offline).toBe('boolean');
    expect(a.app_version).toBeTruthy();
    expect(a.content_version).toBeTruthy();
  });
});

describe('L7 mock draft', () => {
  it('persists, pauses and resumes', () => {
    const t0 = 1_000_000;
    let d = startMockDraft(['a', 'b'], t0, 7_200_000);
    let s = saveMockDraft(emptyState(), d);
    expect(s.mockDraft?.qids).toEqual(['a', 'b']);
    d = pauseMockDraft(d, t0 + 600_000);
    expect(mockTimeLeftMs(d, t0 + 9_000_000)).toBe(6_600_000);
    d = resumeMockDraft(d, t0 + 9_000_000);
    expect(mockTimeLeftMs(d, t0 + 9_000_000)).toBe(6_600_000);
    expect(JSON.parse(JSON.stringify(saveMockDraft(s, d))).mockDraft.paused).toBe(false);
    expect(clearMockDraft(s).mockDraft).toBeNull();
  });
});

describe('L8 revise early', () => {
  it('never changes card dates', () => {
    const now = local(2026, 10, 13, 9);
    const cards = onWrongAnswer({}, qs[0].id, now);
    expect(reviseEarlySet(cat, { cards }, 15, undefined, now).map((q) => q.id)).toEqual([qs[0].id]);
    expect(onCardRecall(cards, qs[0].id, true, now, { early: true })).toBe(cards);
    expect(onCardRecall(cards, qs[0].id, false, now, { early: true })).toBe(cards);
  });
});

describe('L9 learn start path', () => {
  it('returns a Learn action with no fair evidence', () => {
    const a = nextBestAction({ ...emptyState(), startPath: 'learn' }, cat, Date.now());
    expect(a.learn).toBe(true);
    expect(a.kind).toBe('topic');
    expect(a.reason).toBe('Read the key facts first. Questions come when you are ready.');
  });
});
