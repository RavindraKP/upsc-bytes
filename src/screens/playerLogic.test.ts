import { describe, expect, it } from 'vitest';
import {
  checkLabel, choose, clearPick, displayOrder, draftExpired, emptyPick, formatClock, guessInsight, guessSentence, keyAction,
  ladderState, lostMarks, marksFor, marksLine, mockMinutes, mockTally, netMarks, paletteCellState, paletteCounts,
  paletteIndices, parseWalkStep, reasonOrder, reasonsOpenByDefault, reviseLine, reviseTally, setConfidence, signedMarks,
  timeInsight, timerAnnouncement, timerTone, toggleRule, verdictLine, verdictOf, weakestSections
} from './playerLogic';
import type { Card, MockDraft } from '../lib/types';

describe('marks', () => {
  it('uses +2, -0.66 and 0', () => {
    expect(marksFor(1, true)).toBe(2);
    expect(marksFor(1, false)).toBe(-0.66);
    expect(marksFor(null, false)).toBe(0);
    expect(netMarks([{ chosen: 0, correct: true }, { chosen: 1, correct: false }, { chosen: null, correct: false }])).toBe(1.34);
  });
  it('writes verdict lines from the spec', () => {
    expect(verdictLine(verdictOf(0, true))).toBe('Correct. +2 marks');
    expect(verdictLine(verdictOf(0, false))).toBe('Not quite. -0.66 marks');
    expect(verdictLine(verdictOf(null, false))).toBe('Skipped. No marks.');
    expect(signedMarks(12.7)).toBe('+12.7');
  });
});

describe('pick state', () => {
  it('counts changes only after a first choice', () => {
    let p = choose(emptyPick, 1);
    expect(p.changes).toBe(0);
    p = choose(p, 2);
    expect(p).toMatchObject({ chosen: 2, changes: 1 });
    expect(choose(p, 2)).toBe(p);
  });
  it('does not allow choosing a struck-out option', () => {
    const p = toggleRule(emptyPick, 3);
    expect(choose(p, 3)).toBe(p);
    expect(toggleRule(p, 3).eliminated).toEqual([]);
  });
  it('striking out the chosen option clears the choice and confidence', () => {
    let p = setConfidence(choose(emptyPick, 0), 'sure');
    p = toggleRule(p, 0);
    expect(p).toMatchObject({ chosen: null, confidence: null, eliminated: [0] });
  });
  it('confidence needs a choice first', () => {
    expect(setConfidence(emptyPick, 'sure').confidence).toBeNull();
    expect(clearPick(setConfidence(choose(emptyPick, 1), 'guess')).confidence).toBeNull();
  });
  it('guides the pinned button', () => {
    expect(checkLabel(emptyPick)).toEqual({ label: 'Choose an answer', ready: false });
    expect(checkLabel(choose(emptyPick, 1))).toEqual({ label: 'Choose how sure you are', ready: false });
    expect(checkLabel(setConfidence(choose(emptyPick, 1), 'fairly'))).toEqual({ label: 'Check', ready: true });
  });
  it('maps keys', () => {
    expect(keyAction('3')).toEqual({ type: 'choose', index: 2 });
    expect(keyAction('s')).toEqual({ type: 'confidence', value: 'sure' });
    expect(keyAction('G')).toEqual({ type: 'confidence', value: 'guess' });
    expect(keyAction('Enter')).toEqual({ type: 'enter' });
    expect(keyAction('x')).toBeNull();
    expect(displayOrder(4)).toEqual([0, 1, 2, 3]);
    expect(displayOrder(4, [2, 0, 3, 1])).toEqual([2, 0, 3, 1]);
  });
});

describe('result panel', () => {
  it('opens reasons by the spec rules', () => {
    expect(reasonsOpenByDefault('wrong', 'sure')).toBe(true);
    expect(reasonsOpenByDefault('correct', 'sure')).toBe(false);
    expect(reasonsOpenByDefault('correct', 'guess')).toBe(true);
    expect(reasonsOpenByDefault('correct', 'fairly')).toBe(true);
  });
  it('lists chosen and right options first', () => {
    expect(reasonOrder(2, 0)).toEqual([2, 0, 1, 3]);
    expect(reasonOrder(0, 0)).toEqual([0, 1, 2, 3]);
    expect(reasonOrder(null, 3)).toEqual([3, 0, 1, 2]);
  });
  it('words the revise result', () => {
    expect(reviseLine({ recalled: true, graduated: false, days: 3, due: new Date(2027, 0, 5).getTime(), early: false })).toBe('Recalled. Next review in 3 days, on Tuesday.');
    expect(reviseLine({ recalled: false, graduated: false, days: 1, due: 0, early: false })).toBe('Not yet. This card is back tomorrow.');
    expect(reviseLine({ recalled: true, graduated: true, days: 21, due: 0, early: false })).toBe('Recalled for the last time. This card is mastered.');
    expect(reviseLine({ recalled: true, graduated: false, days: 3, due: 0, early: true })).toContain('schedule is unchanged');
  });
  it('draws the memory ladder', () => {
    expect(ladderState(0, false)).toEqual(['current', 'todo', 'todo', 'todo']);
    expect(ladderState(2, false)).toEqual(['done', 'done', 'current', 'todo']);
    expect(ladderState(3, true)).toEqual(['done', 'done', 'done', 'done']);
  });
});

describe('mock helpers', () => {
  const draft = (over: Partial<MockDraft> = {}): MockDraft => ({
    startedAt: 0, endsAt: 1000, qids: ['a', 'b', 'c', 'd'],
    answers: { a: { chosen: 1, confidence: 'sure', changes: 0, eliminated: [] }, b: { chosen: null, confidence: null, changes: 0, eliminated: [] } },
    flags: ['b', 'c'], paused: false, remainingMs: null, index: 0, ...over
  });
  it('plans time at 72 seconds a question', () => {
    expect(mockMinutes(100)).toBe(120);
    expect(mockMinutes(64)).toBe(77);
    expect(mockMinutes(25)).toBe(30);
  });
  it('formats the clock and picks its tone', () => {
    expect(formatClock(7200000)).toBe('2:00:00');
    expect(formatClock(65000)).toBe('01:05');
    expect(formatClock(-5)).toBe('00:00');
    expect(timerTone(11 * 60000)).toBe('ink');
    expect(timerTone(10 * 60000)).toBe('marigold');
    expect(timerTone(5 * 60000)).toBe('bad');
  });
  it('announces only the 30, 10, 5 and 1 minute marks', () => {
    expect(timerAnnouncement(31 * 60000, 29 * 60000)).toBe('30 minutes remaining');
    expect(timerAnnouncement(61000, 59000)).toBe('1 minute remaining');
    expect(timerAnnouncement(20 * 60000, 19 * 60000)).toBeNull();
    expect(timerAnnouncement(11 * 60000, 4 * 60000)).toBe('10 minutes remaining');
  });
  it('expires a pause after 24 hours', () => {
    const pausedAt = 1_000_000;
    const d = draft({ paused: true, remainingMs: 600000, endsAt: pausedAt + 600000 });
    expect(draftExpired(d, pausedAt + 23 * 3600000)).toBe(false);
    expect(draftExpired(d, pausedAt + 25 * 3600000)).toBe(true);
    expect(draftExpired(draft(), 1e12)).toBe(false);
  });
  it('counts and filters the palette', () => {
    const d = draft();
    expect(paletteCounts(d)).toEqual({ answered: 1, flagged: 2, unanswered: 3 });
    expect(paletteIndices(d, 'flagged')).toEqual([1, 2]);
    expect(paletteIndices(d, 'unanswered')).toEqual([1, 2, 3]);
    expect(paletteCellState(d, 0)).toBe('answered');
    expect(paletteCellState(d, 1)).toBe('flagged');
    expect(paletteCellState(d, 3)).toBe('open');
  });
  it('tallies a mock', () => {
    const t = mockTally([{ chosen: 0, correct: true }, { chosen: 0, correct: false }, { chosen: null, correct: false }, { chosen: 1, correct: true }]);
    expect(t).toEqual({ correct: 2, wrong: 1, skipped: 1, net: 3.34, max: 8 });
  });
});

describe('insights', () => {
  const byId = { q1: { subject: 'eco', section: 'bank' }, q2: { subject: 'eco', section: 'bank' }, q3: { subject: 'eco', section: 'tax' }, q4: { subject: 'pol', section: 'writs' } };
  it('finds where marks were lost', () => {
    const r = lostMarks([
      { qid: 'q1', chosen: 0, correct: false }, { qid: 'q2', chosen: null, correct: false }, { qid: 'q3', chosen: 0, correct: true }, { qid: 'q4', chosen: 1, correct: false }
    ], byId);
    expect(r[0]).toEqual({ subject: 'eco', lost: 4.66, topSection: 'bank' });
    expect(r[1]).toEqual({ subject: 'pol', lost: 2.66, topSection: 'writs' });
  });
  it('judges guesses against break-even', () => {
    const good = guessInsight([
      { chosen: 0, correct: true, confidence: 'guess' }, { chosen: 0, correct: false, confidence: 'guess' }, { chosen: 0, correct: false, confidence: 'guess' }, { chosen: 0, correct: false, confidence: 'sure' }
    ])!;
    expect(good.n).toBe(3);
    expect(good.paid).toBe(true);
    expect(guessSentence(good)).toContain('above the break-even of 25%');
    const bad = guessInsight([{ chosen: 0, correct: false, confidence: 'guess' }, { chosen: 0, correct: false, confidence: 'guess' }])!;
    expect(bad.paid).toBe(false);
    expect(guessSentence(bad)).toBe('Your Guess answers were right 0% of the time, below the break-even of 25%. Skipping pure guesses would have saved about 1 marks.');
    expect(guessInsight([{ chosen: 0, correct: true, confidence: 'sure' }])).toBeNull();
  });
  it('averages time and names the slowest subject', () => {
    const t = timeInsight([{ qid: 'q1', timeMs: 80000, chosen: 0 }, { qid: 'q4', timeMs: 40000, chosen: 0 }, { qid: 'q2', timeMs: 0, chosen: null }], byId)!;
    expect(t).toEqual({ avgSeconds: 60, slowestSubject: 'eco' });
    expect(timeInsight([], byId)).toBeNull();
  });
  it('writes the marks line from a range', () => {
    expect(marksLine(0.5, 0.6, (p) => (p * 2 - (1 - p) * 0.66) * 1 - 0, 90)).toMatch(/^At this range, attempting 90 questions would score about \d+ to \d+ of 200\.$/);
  });
  it('picks the weakest sections', () => {
    const w = weakestSections([
      { qid: 'q1', chosen: 0, correct: false }, { qid: 'q2', chosen: 0, correct: false }, { qid: 'q3', chosen: 0, correct: true }, { qid: 'q4', chosen: 0, correct: false }
    ], byId);
    expect(w.map((x) => x.section)).toEqual(['bank', 'writs']);
    expect(w[0]).toMatchObject({ right: 0, total: 2 });
  });
  it('tallies a revise session', () => {
    const card = (g: boolean): Card => ({ qid: 'x', step: 0, due: 0, misses: 1, reason: null, created: 0, graduated: g });
    const r = reviseTally(
      [{ qid: 'a', chosen: 0, correct: true }, { qid: 'b', chosen: 0, correct: false }, { qid: 'c', chosen: 0, correct: true }],
      { a: card(false), b: card(false), c: card(false) },
      { a: card(true), b: card(false), c: card(false) }
    );
    expect(r).toEqual({ total: 3, recalled: 2, backTomorrow: 1, mastered: 1 });
  });
});

describe('lesson walkthrough lines', () => {
  it('hides a trailing verdict', () => {
    expect(parseWalkStep('Statement 1: the President sets up the Commission every five years. True.')).toEqual({
      text: 'Statement 1: the President sets up the Commission every five years.', verdict: true, after: ''
    });
  });
  it('keeps the explanation after a verdict', () => {
    const s = parseWalkStep('Statement 2: "binding". The Commission only recommends. False, and the absolute word was the trap.');
    expect(s.verdict).toBe(false);
    expect(s.text).toBe('Statement 2: "binding". The Commission only recommends.');
    expect(s.after).toBe('the absolute word was the trap.');
  });
  it('reads Yes and No', () => {
    expect(parseWalkStep('Police: State List. No.').verdict).toBe(false);
    expect(parseWalkStep('Marriage and divorce: Concurrent List. Yes. Count: three.')).toMatchObject({ verdict: true, after: 'Count: three.' });
  });
  it('treats other lines as plain reveals', () => {
    expect(parseWalkStep('Cross out every option containing 2. Only "1 and 3 only" remains.')).toEqual({
      text: 'Cross out every option containing 2. Only "1 and 3 only" remains.', verdict: null, after: ''
    });
  });
});
