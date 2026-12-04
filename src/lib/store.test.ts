import { describe, expect, it } from 'vitest';
import { emptyState, migrate } from './store';
import { track, VERBS } from './events';

describe('store migration', () => {
  it('migrates a v1 state', () => {
    const v1 = {
      version: 1,
      userId: 'u-old',
      profile: { examDate: '2027-05-23', attempt: '2', hours: '4', medium: 'English', working: true },
      diagnosticDone: true,
      answers: [{ qid: 'pol-001', chosen: 1, correct: false, confidence: 'sure', mode: 'diagnostic', ts: 5, timeMs: 9 }],
      cards: { 'pol-001': { qid: 'pol-001', step: 0, due: 10, misses: 1, reason: null, created: 5, graduated: false } },
      bandHistory: [{ ts: 1, band: null, accuracy: 0.4 }],
      plan: { minutes: 5, time: '06:00', place: 'home', set: true },
      sessions: [], lessonsDone: ['half-true'],
      events: [{ name: 'x', ts: 1 }]
    };
    const s = migrate(v1);
    expect(s.version).toBe(2);
    expect(s.userId).toBe('u-old');
    expect(s.firstRunDone).toBe(true);
    expect(s.startPath).toBe('check');
    expect(s.answers[0]).toMatchObject({ subject: 'polity', changes: 0, eliminated: [] });
    expect(s.cards['pol-001'].misses).toBe(1);
    expect(s.plan.minutes).toBe(5);
    expect(s.lessonsDone).toEqual(['half-true']);
    expect('bandHistory' in s).toBe(false);
    expect('diagnosticDone' in s).toBe(false);
    expect(s.events).toEqual([]);
    expect(s.consent.analytics).toBeNull();
  });

  it('a v1 state without a finished diagnostic does not set firstRunDone', () => {
    const s = migrate({ version: 1, userId: 'a', diagnosticDone: false, answers: [] });
    expect(s.firstRunDone).toBe(false);
    expect(s.startPath).toBeNull();
  });

  it('keeps a v2 state and fills new fields; junk gives an empty state', () => {
    const s = migrate({ version: 2, userId: 'z', bookmarks: ['a'], settings: { theme: 'dark' } });
    expect(s.bookmarks).toEqual(['a']);
    expect(s.settings).toEqual({ theme: 'dark', textSize: 'normal', timed: false, language: 'en' });
    expect(migrate(null).version).toBe(2);
    expect(migrate('x').answers).toEqual([]);
  });
});

describe('learning events', () => {
  it('appends events and keeps the newest 3000', () => {
    let s = emptyState();
    for (let i = 0; i < 3005; i++) s = track(s, 'answered', 'question:q' + i, { correct: true });
    expect(s.events.length).toBe(3000);
    expect(s.events[2999].object).toBe('question:q3004');
    expect(VERBS).toContain('signed_in');
    expect(VERBS.length).toBe(15);
  });
});
