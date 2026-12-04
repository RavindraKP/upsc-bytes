import { describe, expect, it } from 'vitest';
import { SUBJECT_META } from './catalog';

type Q = Record<string, any>;
const mods = import.meta.glob('../data/*.json', { eager: true }) as Record<string, any>;
const data: Record<string, any> = {};
for (const [p, m] of Object.entries(mods)) data[(p.split('/').pop() ?? p).replace('.json', '')] = m.default ?? m;
const banks = Object.entries(data).filter(([id]) => !id.endsWith('Map'));
const TRAPS = ['extreme_word', 'partially_true', 'similar_names', 'chronology', 'scope_swap', 'negation', 'number_detail'];
/** Questions allowed to carry year/paper: Polity ones that already had them. */
const YEAR_ALLOWED = new Set(['pyq-2024-gs1-001']);

describe('data integrity over every bank present', () => {
  it('has at least one bank', () => expect(banks.length).toBeGreaterThan(0));
  const allIds = new Map<string, string>();
  for (const [id, bank] of banks) {
    describe(id, () => {
      const map = data[id + 'Map'];
      it('is a known subject', () => expect(SUBJECT_META.some((m) => m.id === id)).toBe(true));
      it('has sections whose weights sum to 1 within 0.01', () => {
        const total = bank.sections.reduce((s: number, x: Q) => s + x.weight, 0);
        expect(Math.abs(total - 1)).toBeLessThanOrEqual(0.01);
      });
      it('every question is well formed', () => {
        const secs = new Set(bank.sections.map((s: Q) => s.id));
        const topics = new Set((map?.topics ?? []).map((t: Q) => t.id));
        const bad: string[] = [];
        for (const q of bank.questions as Q[]) {
          if (allIds.has(q.id)) bad.push(`${q.id} duplicated (also in ${allIds.get(q.id)})`);
          allIds.set(q.id, id);
          if (!Array.isArray(q.options) || q.options.length !== 4) bad.push(`${q.id} needs 4 options`);
          else if (q.options.some((o: Q) => !o.text || !o.why)) bad.push(`${q.id} option missing text or reason`);
          if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) bad.push(`${q.id} answer out of range`);
          if (!secs.has(q.section)) bad.push(`${q.id} bad section ${q.section}`);
          if (map && !topics.has(q.mapTopic)) bad.push(`${q.id} bad mapTopic ${q.mapTopic}`);
          if (![1, 2, 3].includes(q.difficulty)) bad.push(`${q.id} bad difficulty`);
          if (!q.card || !q.source || !q.stem) bad.push(`${q.id} missing card, source or stem`);
          if (q.trap !== undefined && !TRAPS.includes(q.trap)) bad.push(`${q.id} bad trap`);
          if ((q.year !== undefined || q.paper !== undefined) && !YEAR_ALLOWED.has(q.id)) bad.push(`${q.id} has year/paper but is not allow-listed`);
        }
        expect(bad).toEqual([]);
      });
      it('map links point to real topics', () => {
        if (!map) return;
        const ids = new Set(map.topics.map((t: Q) => t.id));
        const secIds = new Set(map.sections.map((s: Q) => s.id));
        const bad = (map.links as string[][]).filter(([a, b]) => !ids.has(a) || !ids.has(b));
        expect(bad).toEqual([]);
        expect(map.topics.filter((t: Q) => !secIds.has(t.section)).map((t: Q) => t.id)).toEqual([]);
      });
    });
  }
});
