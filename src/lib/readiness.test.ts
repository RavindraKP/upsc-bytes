import { describe, expect, it } from 'vitest';
import { DAY } from './util';
import { MAX_SE, PRIOR_MEAN, SLOPE_AT_HALF, changeOver, checkpointDue, checkpointSet, fitTheta, likeWithLike, overallReadiness, prob, subjectReadiness, type FairItem } from './readiness';
import { answer, mulberry32, synthCatalog } from './testkit';
import { emptyState } from './store';

const NOW = Date.UTC(2026, 11, 1);
const cat = synthCatalog();

/** Answers the first n polity questions with a given correctness rule, one per hour ending at NOW. */
function run(n: number, ok: (i: number) => boolean, subject = 'polity') {
  const qs = cat.live.find((s) => s.id === subject)!.bank!.questions;
  return qs.slice(0, n).map((q, i) => answer(q.id, subject, ok(i), NOW - (n - i) * 3600_000));
}

describe('readiness model', () => {
  it('constants follow the contract', () => {
    expect(prob(PRIOR_MEAN)).toBeCloseTo(0.5, 6);
    expect(SLOPE_AT_HALF).toBeCloseTo(1 / 6, 6);
    expect(MAX_SE).toBeCloseTo(0.5618, 3);
  });

  it('a random guesser estimates near 25%, never far below', () => {
    const rand = mulberry32(7);
    const lows: number[] = [];
    for (let k = 0; k < 40; k++) {
      const a = cat.live[0].bank!.questions.slice(0, 40).map((q, i) => answer(q.id, 'polity', rand() < 0.25, NOW - (40 - i) * 3600_000));
      const r = subjectReadiness(cat, a, 'polity', NOW);
      lows.push(r.estimate);
      expect(r.estimate).toBeGreaterThan(0.22);
    }
    const mean = lows.reduce((s, x) => s + x, 0) / lows.length;
    expect(mean).toBeGreaterThan(0.25);
    expect(mean).toBeLessThan(0.36);
  });

  it('no band after 10 straight correct answers; a band after about 25', () => {
    expect(subjectReadiness(cat, run(10, () => true), 'polity', NOW).band).toBeNull();
    expect(subjectReadiness(cat, run(10, () => true), 'polity', NOW).ready).toBe(false);
    const r = subjectReadiness(cat, run(25, (i) => i % 5 !== 0), 'polity', NOW);
    expect(r.ready).toBe(true);
    expect(r.band).not.toBeNull();
  });

  it('never counts skipped, review or repeat attempts', () => {
    const qs = cat.live[0].bank!.questions;
    const a = [
      answer(qs[0].id, 'polity', true, NOW - 5000, 'review'),
      answer(qs[1].id, 'polity', true, NOW - 4000, 'practice', { chosen: null }),
      answer(qs[2].id, 'polity', false, NOW - 3000),
      answer(qs[2].id, 'polity', true, NOW - 2000)
    ];
    expect(subjectReadiness(cat, a, 'polity', NOW).n).toBe(1);
  });

  it('80% range covers the true value 72 to 92% of the time', () => {
    const rand = mulberry32(2026);
    const normal = () => Math.sqrt(-2 * Math.log(Math.max(rand(), 1e-12))) * Math.cos(2 * Math.PI * rand());
    const bs = [-0.8, 0, 0.8];
    let cover = 0;
    const trials = 1500;
    for (let t = 0; t < trials; t++) {
      const theta = PRIOR_MEAN + normal();
      const items: FairItem[] = Array.from({ length: 30 }, (_, i) => {
        const d = (i % 3) + 1;
        return { qid: 'q' + i, subject: 'polity', difficulty: d, ts: NOW, correct: rand() < prob(theta, bs[d - 1]) };
      });
      const fit = fitTheta(items, NOW);
      const lo = prob(fit.theta - 1.2816 * fit.se);
      const hi = prob(fit.theta + 1.2816 * fit.se);
      const truth = prob(theta);
      if (truth >= lo && truth <= hi) cover++;
    }
    const rate = cover / trials;
    expect(rate).toBeGreaterThan(0.72);
    expect(rate).toBeLessThan(0.92);
  });

  it('overall readiness combines ready subjects by weight', () => {
    const a = [...run(30, (i) => i % 4 !== 0, 'polity'), ...run(30, (i) => i % 2 === 0, 'history')];
    const o = overallReadiness(cat, a, NOW);
    const p = o.subjects.find((s) => s.subject === 'polity')!;
    const h = o.subjects.find((s) => s.subject === 'history')!;
    expect(p.ready && h.ready).toBe(true);
    const wp = cat.subjects.find((s) => s.id === 'polity')!.weight;
    const wh = cat.subjects.find((s) => s.id === 'history')!.weight;
    expect(o.estimate).toBeCloseTo((wp * p.estimate + wh * h.estimate) / (wp + wh), 8);
    expect(o.coverage).toBeCloseTo(wp + wh, 8);
    expect(o.ready).toBe(true);
    expect(o.low).toBeLessThan(o.estimate);
    expect(o.high).toBeGreaterThan(o.estimate);
  });

  it('overall is not ready with no ready subject', () => {
    const o = overallReadiness(cat, run(5, () => true), NOW);
    expect(o.ready).toBe(false);
    expect(o.band).toBeNull();
    expect(o.coverage).toBe(0);
  });

  it('older evidence counts for less', () => {
    const qs = cat.live[0].bank!.questions.slice(0, 30);
    // A: old mistakes, recent successes. B: old successes, recent mistakes.
    const A = qs.map((q, i) => answer(q.id, 'polity', i >= 15, NOW - (i < 15 ? 90 * DAY : 0) - i * 1000));
    const B = qs.map((q, i) => answer(q.id, 'polity', i < 15, NOW - (i < 15 ? 90 * DAY : 0) - i * 1000));
    expect(subjectReadiness(cat, A, 'polity', NOW).estimate).toBeGreaterThan(subjectReadiness(cat, B, 'polity', NOW).estimate + 0.1);
  });

  it('changeOver returns null without evidence then compares with the past', () => {
    expect(changeOver(cat, [], NOW, 28, 'polity')).toBeNull();
    const big = synthCatalog({ polity: 200 });
    const qs = big.live[0].bank!.questions;
    const old = qs.slice(0, 70).map((q, i) => answer(q.id, 'polity', i % 2 === 0, NOW - 29 * DAY + i * 1000));
    const recent = qs.slice(70, 140).map((q, i) => answer(q.id, 'polity', i % 8 !== 0, NOW - 3 * DAY + i * 1000));
    const c = changeOver(big, [...old, ...recent], NOW, 28, 'polity');
    expect(c).not.toBeNull();
    expect(c!.delta).toBeGreaterThan(0);
  });

  it('likeWithLike needs 5 answers in both windows', () => {
    const qs = cat.live[0].bank!.questions.filter((q) => q.difficulty === 2);
    const mk = (from: number, to: number, ok: boolean) => qs.slice(from, to).map((q, i) => answer(q.id, 'polity', ok, NOW - (from < 6 ? 20 : 3) * DAY + i * 1000));
    const a = [...mk(0, 6, false), ...mk(6, 12, true)];
    const r = likeWithLike(cat, a, NOW);
    expect(r.length).toBe(1);
    expect(r[0].delta).toBe(1);
    expect(likeWithLike(cat, mk(0, 3, true), NOW)).toEqual([]);
  });

  it('checkpoint is due 14 days after first fair answer or last checkpoint', () => {
    const s = emptyState();
    expect(checkpointDue(s, NOW)).toBe(false);
    s.answers = run(3, () => true).map((a) => ({ ...a, ts: NOW - 15 * DAY }));
    expect(checkpointDue(s, NOW)).toBe(true);
    s.checkpoints = [{ ts: NOW - 2 * DAY, qids: [], correct: 0, estimateAfter: null }];
    expect(checkpointDue(s, NOW)).toBe(false);
  });

  it('checkpoint set never repeats seen questions and follows subject weights', () => {
    const seen = run(20, () => true);
    const set = checkpointSet(cat, seen, ['polity', 'history', 'economy'], 15, mulberry32(3));
    const seenIds = new Set(seen.map((a) => a.qid));
    expect(set.length).toBe(15);
    expect(set.every((q) => !seenIds.has(q.id))).toBe(true);
    expect(new Set(set.map((q) => q.id)).size).toBe(15);
    const bySub = (id: string) => set.filter((q) => q.subject === id).length;
    expect(bySub('polity') + bySub('history') + bySub('economy')).toBe(15);
    expect(bySub('economy')).toBeGreaterThanOrEqual(bySub('history'));
  });
});
