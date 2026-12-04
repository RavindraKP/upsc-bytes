import { describe, expect, it } from 'vitest';
import { SUBJECT_META, buildCatalog, catalog } from './catalog';
import { synthBank, synthCatalog } from './testkit';

describe('catalog', () => {
  it('weights of the GS Paper I subjects sum to 1', () => {
    const total = SUBJECT_META.filter((m) => m.id !== 'csat').reduce((s, m) => s + m.weight, 0);
    expect(total).toBeCloseTo(1, 6);
  });

  it('a subject is live only with 20 or more questions; current affairs and CSAT are always coming', () => {
    const c = buildCatalog({
      '../data/polity.json': { default: synthBank('polity', 20) },
      '../data/history.json': { default: synthBank('history', 19) },
      '../data/currentaffairs.json': { default: synthBank('currentaffairs', 40) }
    });
    const status = Object.fromEntries(c.subjects.map((s) => [s.id, s.status]));
    expect(status.polity).toBe('live');
    expect(status.history).toBe('coming');
    expect(status.currentaffairs).toBe('coming');
    expect(status.csat).toBe('coming');
    expect(c.live.map((s) => s.id)).toEqual(['polity']);
  });

  it('tolerates missing files and missing maps, and sets the subject on every question', () => {
    const c = buildCatalog({ '../data/economy.json': synthBank('economy', 30) });
    const eco = c.subjects.find((s) => s.id === 'economy')!;
    expect(eco.map).toBeNull();
    expect(c.subjects.find((s) => s.id === 'polity')!.bank).toBeNull();
    expect(c.questions.every((q) => q.subject === 'economy')).toBe(true);
    expect(c.byId['economy-001'].subject).toBe('economy');
    expect(buildCatalog({}).live).toEqual([]);
  });

  it('the real catalog builds and has Polity live', () => {
    expect(catalog.subjects.length).toBe(9);
    expect(catalog.live.some((s) => s.id === 'polity')).toBe(true);
    expect(synthCatalog().live.length).toBe(3);
  });
});
