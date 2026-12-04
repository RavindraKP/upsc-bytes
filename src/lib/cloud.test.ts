import { describe, expect, it } from 'vitest';
import { cloudConfigured, deleteCloudData, loadCloud, mergeStates, saveCloud, sendEmailCode } from './cloud';
import { emptyState } from './store';
import { answer } from './testkit';

describe('cloud', () => {
  it('is off without keys and every call resolves harmlessly', async () => {
    expect(cloudConfigured).toBe(false);
    expect(await loadCloud('u')).toBeNull();
    expect((await saveCloud('u', emptyState())).ok).toBe(false);
    expect((await sendEmailCode('a@b.c')).ok).toBe(false);
    expect((await deleteCloudData('u')).ok).toBe(false);
  });

  it('merges two copies without losing work', () => {
    const a = { ...emptyState(), userId: 'a', updatedAt: 100, bookmarks: ['x'], profile: null };
    const b = { ...emptyState(), userId: 'b', updatedAt: 200, bookmarks: ['y'], profile: { examDate: '2027-05-23', attempt: '1' as const, hours: '4', medium: 'English' as const, working: false } };
    a.answers = [answer('q1', 'polity', true, 1), answer('q2', 'polity', false, 2)];
    b.answers = [answer('q2', 'polity', false, 2), answer('q3', 'polity', true, 3)];
    a.cards = { q2: { qid: 'q2', step: 1, due: 500, misses: 1, reason: null, created: 2, graduated: false } };
    b.cards = {
      q2: { qid: 'q2', step: 0, due: 900, misses: 3, reason: null, created: 2, graduated: false },
      q3: { qid: 'q3', step: 0, due: 10, misses: 1, reason: null, created: 3, graduated: false }
    };
    const m = mergeStates(a, b);
    expect(m.answers.map((x) => x.qid)).toEqual(['q1', 'q2', 'q3']);
    expect(m.cards.q2.due).toBe(900);
    expect(m.cards.q2.misses).toBe(3);
    expect(Object.keys(m.cards).sort()).toEqual(['q2', 'q3']);
    expect(m.bookmarks.sort()).toEqual(['x', 'y']);
    expect(m.profile?.attempt).toBe('1');
    expect(m.updatedAt).toBe(200);
    expect(m.userId).toBe('a');
  });
});
