import { describe, expect, it } from 'vitest';
import bankJson from '../data/polity.json';
import type { Answer, Bank } from './types';
import {
  DAY,
  bandFor,
  diagnosticSet,
  dueCards,
  expectedNetMarks,
  onCardRecall,
  onWrongAnswer,
  practiceSet,
  readiness,
  seeded,
  smoothed
} from './model';

const bank = bankJson as Bank;

describe('question bank', () => {
  it('has unique ids and valid answers, sections and patterns', () => {
    const ids = new Set<string>();
    const sections = new Set(bank.sections.map((s) => s.id));
    const patterns = new Set(bank.patterns.map((p) => p.id));
    for (const q of bank.questions) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      expect(q.options.length).toBe(4);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(sections.has(q.section)).toBe(true);
      expect(patterns.has(q.pattern)).toBe(true);
      for (const o of q.options) expect(o.why.length).toBeGreaterThan(10);
      expect(q.card.length).toBeGreaterThan(10);
    }
  });
  it('covers every section', () => {
    for (const s of bank.sections) expect(bank.questions.some((q) => q.section === s.id)).toBe(true);
  });
  it('section weights sum to 1', () => {
    expect(bank.sections.reduce((s, x) => s + x.weight, 0)).toBeCloseTo(1, 5);
  });
});

describe('marking and bands', () => {
  it('break-even accuracy for attempting is about 25%', () => {
    expect(expectedNetMarks(0.248)).toBeCloseTo(0, 2);
  });
  it('65% accuracy over 85 attempts gives about 90 marks', () => {
    expect(85 * expectedNetMarks(0.65)).toBeGreaterThan(90);
    expect(85 * expectedNetMarks(0.6)).toBeLessThan(90);
  });
  it('bands follow thresholds', () => {
    expect(bandFor(0.7)).toBe('competitive');
    expect(bandFor(0.55)).toBe('within_reach');
    expect(bandFor(0.4)).toBe('building');
  });
  it('smoothing pulls small samples towards 50%', () => {
    expect(smoothed(1, 1)).toBeCloseTo(0.6);
    expect(smoothed(0, 0)).toBe(0.5);
  });
  it('no band before 20 answers', () => {
    const answers: Answer[] = bank.questions.slice(0, 10).map((q, i) => ({
      qid: q.id, chosen: q.answer, correct: true, confidence: 'sure', mode: 'practice', ts: i, timeMs: 1000
    }));
    const r = readiness(bank, answers);
    expect(r.band).toBeNull();
    expect(r.needed).toBe(10);
  });
  it('skipped questions do not count as attempts', () => {
    const answers: Answer[] = bank.questions.slice(0, 25).map((q, i) => ({
      qid: q.id, chosen: null, correct: false, confidence: null, mode: 'practice', ts: i, timeMs: 1000
    }));
    expect(readiness(bank, answers).band).toBeNull();
  });
});

describe('weak-spot cards', () => {
  const now = 1_000_000_000_000;
  it('a wrong answer creates a card due tomorrow', () => {
    const cards = onWrongAnswer({}, 'pol-001', now);
    expect(cards['pol-001'].due).toBe(now + DAY);
    expect(cards['pol-001'].misses).toBe(1);
  });
  it('missing again raises the count, no duplicate', () => {
    let cards = onWrongAnswer({}, 'pol-001', now);
    cards = onWrongAnswer(cards, 'pol-001', now + DAY);
    expect(Object.keys(cards).length).toBe(1);
    expect(cards['pol-001'].misses).toBe(2);
  });
  it('graduates after correct recalls at 1, 3, 7 and 21 days', () => {
    let cards = onWrongAnswer({}, 'pol-001', now);
    let t = now;
    for (let i = 0; i < 3; i++) {
      t = cards['pol-001'].due;
      cards = onCardRecall(cards, 'pol-001', true, t);
      expect(cards['pol-001'].graduated).toBe(false);
    }
    expect(cards['pol-001'].due - t).toBe(21 * DAY);
    cards = onCardRecall(cards, 'pol-001', true, cards['pol-001'].due);
    expect(cards['pol-001'].graduated).toBe(true);
  });
  it('a wrong recall resets to one day', () => {
    let cards = onWrongAnswer({}, 'pol-001', now);
    cards = onCardRecall(cards, 'pol-001', true, now + DAY);
    cards = onCardRecall(cards, 'pol-001', false, now + 4 * DAY);
    expect(cards['pol-001'].step).toBe(0);
    expect(cards['pol-001'].due).toBe(now + 5 * DAY);
  });
  it('due cards only include cards whose time has come', () => {
    const cards = onWrongAnswer({}, 'pol-001', now);
    expect(dueCards(bank, cards, now).length).toBe(0);
    expect(dueCards(bank, cards, now + DAY).length).toBe(1);
  });
});

describe('choosing questions', () => {
  it('diagnostic covers 10 sections in 12 questions', () => {
    const set = diagnosticSet(bank, 12, seeded(7));
    expect(set.length).toBe(12);
    expect(new Set(set.map((q) => q.section)).size).toBe(bank.sections.length);
  });
  it('practice avoids questions answered correctly in the last 3 days', () => {
    const now = 1_000_000_000_000;
    const answers: Answer[] = bank.questions.slice(0, 5).map((q) => ({
      qid: q.id, chosen: q.answer, correct: true, confidence: 'sure', mode: 'practice', ts: now - DAY, timeMs: 1000
    }));
    const set = practiceSet(bank, answers, new Set(), 10, now, seeded(3));
    expect(set.length).toBe(10);
    for (const a of answers) expect(set.some((q) => q.id === a.qid)).toBe(false);
  });
  it('practice favours weak sections', () => {
    const now = 1_000_000_000_000;
    const weak = bank.questions.filter((q) => q.section === 'rd').slice(0, 3);
    const answers: Answer[] = weak.map((q) => ({
      qid: q.id, chosen: (q.answer + 1) % 4, correct: false, confidence: 'sure', mode: 'practice', ts: now - 5 * DAY, timeMs: 1000
    }));
    const set = practiceSet(bank, answers, new Set(), 5, now, seeded(11));
    expect(set.filter((q) => q.section === 'rd').length).toBeGreaterThanOrEqual(2);
  });
});

import mapJson from '../data/polityMap.json';
import type { SyllabusMap } from './types';
import { neighbours, topicPracticeSet, topicStates } from './model';
const smap = mapJson as unknown as SyllabusMap;

describe('syllabus map', () => {
  it('every question points to a real map topic', () => {
    const ids = new Set(smap.topics.map((t) => t.id));
    for (const q of bank.questions) expect(ids.has(q.mapTopic)).toBe(true);
  });
  it('every link joins two real topics', () => {
    const ids = new Set(smap.topics.map((t) => t.id));
    for (const [a, b] of smap.links) {
      expect(ids.has(a)).toBe(true);
      expect(ids.has(b)).toBe(true);
    }
  });
  it('a wrong answer marks its topic as a weak spot', () => {
    const q = bank.questions[0];
    const now = 1_000_000_000_000;
    const answers: Answer[] = [{ qid: q.id, chosen: (q.answer + 1) % 4, correct: false, confidence: 'sure', mode: 'practice', ts: now, timeMs: 1 }];
    const cards = onWrongAnswer({}, q.id, now);
    expect(topicStates(smap, bank, answers, cards)[q.mapTopic].status).toBe('weak');
  });
  it('topics without questions are marked empty, untouched ones not started', () => {
    const st = topicStates(smap, bank, [], {});
    expect(Object.values(st).some((s) => s.status === 'empty')).toBe(true);
    expect(st['a21'].status === 'empty' || st['a21'].status === 'none').toBe(true);
    expect(st['priv'].status).toBe('none');
  });
  it('topic practice puts the topic first, then its linked topics', () => {
    const set = topicPracticeSet(smap, bank, 'writ', 10, seeded(5));
    expect(set[0].mapTopic).toBe('writ');
    const allowed = new Set(['writ', ...neighbours(smap, 'writ')]);
    for (const q of set) expect(allowed.has(q.mapTopic) || q.section === 'rd').toBe(true);
  });
  it('thin topics are topped up from the same section (up to 5, or all the section has)', () => {
    const set = topicPracticeSet(smap, bank, 'ca', 10, seeded(9));
    expect(set[0].mapTopic).toBe('ca');
    const available = new Set([...bank.questions.filter((q) => q.section === 'cf'), ...bank.questions.filter((q) => neighbours(smap, 'ca').includes(q.mapTopic))].map((q) => q.id)).size;
    expect(set.length).toBe(Math.min(10, Math.max(available, 1)));
    for (const q of set.slice(1)) expect(q.section === 'cf' || neighbours(smap, 'ca').includes(q.mapTopic)).toBe(true);
  });
});
