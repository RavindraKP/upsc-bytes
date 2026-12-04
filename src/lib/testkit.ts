/** Helpers for tests: a synthetic catalog and a good random number generator. */
import { buildCatalog } from './catalog';
import type { Answer, Bank, Catalog, Mode } from './types';

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function synthBank(id: string, count: number): Bank {
  const sections = [
    { id: 's1', name: 'One', weight: 0.4 },
    { id: 's2', name: 'Two', weight: 0.3 },
    { id: 's3', name: 'Three', weight: 0.2 },
    { id: 's4', name: 'Four', weight: 0.1 }
  ];
  return {
    subject: id,
    subjectName: id,
    sections,
    patterns: [{ id: 'single', name: 'Single' }, { id: 'statements', name: 'Statements' }],
    questions: Array.from({ length: count }, (_, i) => ({
      id: `${id}-${String(i + 1).padStart(3, '0')}`,
      subject: id,
      section: sections[i % 4].id,
      topic: 't',
      pattern: i % 2 ? 'statements' : 'single',
      difficulty: (i % 3) + 1,
      stem: 'Stem',
      options: [0, 1, 2, 3].map((k) => ({ text: 'o' + k, why: 'because' })),
      answer: i % 4,
      card: 'card',
      source: 'src',
      mapTopic: 'm' + (i % 4)
    }))
  };
}

export function synthMap(): unknown {
  return {
    sections: [{ id: 's1', name: 'One' }],
    topics: [0, 1, 2, 3].map((i) => ({ id: 'm' + i, section: 's' + (i + 1), name: 'Topic ' + i, ref: '', desc: '' })),
    links: [['m0', 'm1'], ['m1', 'm2']]
  };
}

export function synthCatalog(counts: Record<string, number> = { polity: 60, history: 60, economy: 60 }): Catalog {
  const mods: Record<string, unknown> = {};
  for (const [id, n] of Object.entries(counts)) {
    mods[`../data/${id}.json`] = { default: synthBank(id, n) };
    mods[`../data/${id}Map.json`] = { default: synthMap() };
  }
  return buildCatalog(mods);
}

export function answer(qid: string, subject: string, correct: boolean, ts: number, mode: Mode = 'practice', extra: Partial<Answer> = {}): Answer {
  return { qid, subject, changes: 0, eliminated: [], chosen: correct ? 0 : 1, correct, confidence: 'fairly', mode, ts, timeMs: 20000, ...extra };
}
