import { describe, expect, it } from 'vitest';
import {
  DAY, activeCards, bandFor, diagnosticSet, dueCards, expectedNetMarks, isConfidentMistake, mockSet, nextBestAction,
  onCardRecall, onWrongAnswer, practiceSet, prioritisedDueCards, prioritySections, reminderIcs, sectionStats, seeded,
  smoothed, streak, subjectStats, topicStates, computeGains, startOfLocalDay
} from './model';
import { emptyState } from './store';
import { answer, mulberry32, synthCatalog } from './testkit';

const cat = synthCatalog();
const NOW = Date.UTC(2026, 10, 13, 6, 0, 0);
const polity = cat.live.find((s) => s.id === 'polity')!;
const qs = polity.bank!.questions;

describe('marking and bands', () => {
  it('break-even accuracy is 25%', () => {
    expect(expectedNetMarks(0.25)).toBeCloseTo(0.005, 3);
    expect(expectedNetMarks(0.65)).toBeCloseTo(1.07, 2);
    expect(bandFor(0.65)).toBe('competitive');
    expect(bandFor(0.5)).toBe('within_reach');
    expect(bandFor(0.49)).toBe('building');
    expect(smoothed(0, 0)).toBe(0.5);
  });
});

describe('weak-spot cards', () => {
  it('wrong creates a card due tomorrow; repeat raises misses', () => {
    let c = onWrongAnswer({}, 'a', NOW);
    expect(c.a.due).toBe(startOfLocalDay(NOW, 1));
    c = onWrongAnswer(c, 'a', NOW);
    expect(c.a.misses).toBe(2);
  });
  it('graduates after recalls at 1, 3, 7 and 21 days; wrong recall resets', () => {
    let c = onWrongAnswer({}, 'a', NOW);
    c = onCardRecall(c, 'a', true, NOW);
    expect(c.a.due).toBe(startOfLocalDay(NOW, 3));
    c = onCardRecall(c, 'a', true, NOW);
    expect(c.a.due).toBe(startOfLocalDay(NOW, 7));
    c = onCardRecall(c, 'a', false, NOW);
    expect(c.a.step).toBe(0);
    for (let i = 0; i < 4; i++) c = onCardRecall(c, 'a', true, NOW);
    expect(c.a.graduated).toBe(true);
  });
  it('due and active cards respect subject filter and graduation', () => {
    const h = cat.live.find((s) => s.id === 'history')!.bank!.questions[0];
    let c = onWrongAnswer({}, qs[0].id, NOW - 2 * DAY);
    c = onWrongAnswer(c, h.id, NOW - 2 * DAY);
    expect(dueCards(cat, c, NOW).length).toBe(2);
    expect(dueCards(cat, c, NOW, 'history').length).toBe(1);
    expect(dueCards(cat, c, NOW - 2 * DAY).length).toBe(0);
    expect(activeCards(cat, { ...c, [h.id]: { ...c[h.id], graduated: true } }).length).toBe(1);
  });
  it('confident mistakes come first', () => {
    let c = onWrongAnswer({}, qs[0].id, NOW - 2 * DAY);
    c = onWrongAnswer(c, qs[1].id, NOW - 3 * DAY);
    const a = [
      answer(qs[1].id, 'polity', false, NOW - 3 * DAY, 'practice', { confidence: 'guess' }),
      answer(qs[0].id, 'polity', false, NOW - 2 * DAY, 'practice', { confidence: 'sure' })
    ];
    expect(isConfidentMistake(a, qs[0].id)).toBe(true);
    expect(prioritisedDueCards(cat, c, a, NOW)[0].qid).toBe(qs[0].id);
  });
});

describe('choosing questions', () => {
  it('diagnostic spreads over sections by weight, for one subject', () => {
    const d = diagnosticSet(cat, 'polity', 12, mulberry32(1));
    expect(d.length).toBe(12);
    expect(d.every((q) => q.subject === 'polity')).toBe(true);
    const count = (s: string) => d.filter((q) => q.section === s).length;
    expect(count('s1')).toBeGreaterThan(count('s4'));
    expect(diagnosticSet(cat, 'nope')).toEqual([]);
  });
  it('mock uses unseen first and never repeats a seen question when enough are unseen', () => {
    const seen = qs.slice(0, 20).map((q, i) => answer(q.id, 'polity', true, NOW + i));
    const m = mockSet(cat, seen, [], 100, mulberry32(5));
    const seenIds = new Set(seen.map((a) => a.qid));
    expect(m.length).toBe(100);
    expect(m.every((q) => !seenIds.has(q.id))).toBe(true);
    expect(new Set(m.map((q) => q.id)).size).toBe(100);
    expect(mockSet(cat, [], [], 1000).length).toBe(180);
  });
  it('practice puts due reviews first and respects the subject filter', () => {
    const s = emptyState();
    s.cards = onWrongAnswer({}, qs[0].id, NOW - 2 * DAY);
    s.answers = [answer(qs[0].id, 'polity', false, NOW - 2 * DAY)];
    const set = practiceSet(cat, s, 'daily', {}, seeded(9), NOW);
    expect(set[0].id).toBe(qs[0].id);
    expect(set.length).toBe(20);
    expect(new Set(set.map((q) => q.id)).size).toBe(20);
    const only = practiceSet(cat, s, 'quick', { subject: 'history' }, seeded(9), NOW);
    expect(only.every((q) => q.subject === 'history')).toBe(true);
    expect(practiceSet(cat, s, 'check', { subject: 'economy' }, seeded(2), NOW).length).toBe(12);
  });
  it('prioritySections ranks by overall weight x shortfall', () => {
    const p = prioritySections(cat, [], 3);
    expect(p.length).toBe(3);
    expect(p[0].need).toBeGreaterThanOrEqual(p[1].need);
    expect(p[0].subject).toBe('polity');
  });
});

describe('stats and topics', () => {
  it('section and subject stats ignore skips', () => {
    const a = [answer(qs[0].id, 'polity', true, 1), answer(qs[1].id, 'polity', false, 2, 'practice', { chosen: null })];
    expect(sectionStats(polity, a).s1.attempted).toBe(1);
    expect(subjectStats(cat, a).polity.correct).toBe(1);
  });
  it('a wrong answer marks its topic weak; untouched topics are none', () => {
    const a = [answer(qs[0].id, 'polity', false, 1)];
    const t = topicStates(polity, a, onWrongAnswer({}, qs[0].id, 1));
    expect(t[qs[0].mapTopic].status).toBe('weak');
    expect(t.m3.status).toBe('none');
  });
  it('gains count cleared cards and new weak spots', () => {
    const s = [answer(qs[1].id, 'polity', true, NOW, 'review'), answer(qs[3].id, 'polity', false, NOW)];
    const g = computeGains(cat, { answers: [], cards: {} }, { answers: s, cards: {} }, s, NOW);
    expect(g.cardsCleared).toBe(1);
    expect(g.newWeakSpots).toBe(1);
    expect(g.net).toBeCloseTo(1.34);
  });
});

describe('next best action', () => {
  it('follows the rules in order', () => {
    const s = emptyState();
    expect(nextBestAction(s, cat, NOW).kind).toBe('check');
    expect(nextBestAction({ ...s, startPath: 'learn' }, cat, NOW).kind).toBe('topic');
    const fresh = [answer(qs[0].id, 'polity', true, NOW - DAY)];
    expect(nextBestAction({ ...s, answers: fresh }, cat, NOW).kind).toBe('daily');
    expect(nextBestAction({ ...s, answers: [answer(qs[0].id, 'polity', true, NOW - 20 * DAY)] }, cat, NOW).kind).toBe('checkpoint');
    let cards = {};
    for (let i = 1; i <= 6; i++) cards = onWrongAnswer(cards, qs[i].id, NOW - 3 * DAY);
    const r = nextBestAction({ ...s, answers: fresh, cards }, cat, NOW);
    expect(r.kind).toBe('revise');
    expect(r.reason).toBe('6 mistakes are due for review today.');
  });
});

describe('streak and reminder', () => {
  const log = (d: number) => ({ ts: NOW - d * DAY, kind: 'daily' as const, items: 5, correct: 3, durationMs: 1 });
  it('forgives one missed day a week', () => {
    expect(streak([], NOW)).toBe(0);
    expect(streak([log(0), log(1), log(2)], NOW)).toBe(3);
    expect(streak([log(0), log(2), log(3)], NOW)).toBe(3);
    expect(streak([log(0), log(3), log(4)], NOW)).toBe(1);
  });
  it('reminder repeats daily until the exam', () => {
    const ics = reminderIcs({ minutes: 15, time: '07:30', place: 'Library', set: true }, '2027-05-23');
    expect(ics).toContain('RRULE:FREQ=DAILY;UNTIL=20270523T235900');
    expect(ics).toContain('LOCATION:Library');
  });
});
