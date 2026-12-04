import type { Bank, Catalog, Question, Subject, SyllabusMap } from './types';

/** Minimum bank size for a subject to go live. */
export const MIN_LIVE_QUESTIONS = 20;

interface SubjectMeta {
  id: string;
  name: string;
  short: string;
  weight: number; // provisional share of GS Paper I; the weights of the first eight sum to 1
  alwaysComing?: boolean;
}

/** Subject table in display order. */
export const SUBJECT_META: SubjectMeta[] = [
  { id: 'polity', name: 'Polity', short: 'Polity', weight: 0.15 },
  { id: 'history', name: 'History', short: 'History', weight: 0.14 },
  { id: 'culture', name: 'Art and Culture', short: 'Culture', weight: 0.06 },
  { id: 'geography', name: 'Geography', short: 'Geography', weight: 0.14 },
  { id: 'economy', name: 'Economy', short: 'Economy', weight: 0.15 },
  { id: 'environment', name: 'Environment', short: 'Environment', weight: 0.14 },
  { id: 'scitech', name: 'Science and Technology', short: 'Sci-Tech', weight: 0.1 },
  { id: 'currentaffairs', name: 'Current affairs', short: 'Current', weight: 0.12, alwaysComing: true },
  { id: 'csat', name: 'CSAT (Paper II)', short: 'CSAT', weight: 0, alwaysComing: true }
];

/** A JSON module as Vite hands it over: the object itself, or { default: object }. */
function unwrap(mod: unknown): unknown {
  if (mod && typeof mod === 'object' && 'default' in (mod as Record<string, unknown>)) return (mod as { default: unknown }).default;
  return mod;
}

function fileId(path: string): string {
  return (path.split('/').pop() ?? path).replace(/\.json$/i, '');
}

const isBank = (x: unknown): x is Bank => !!x && typeof x === 'object' && Array.isArray((x as Bank).questions) && Array.isArray((x as Bank).sections);
const isMap = (x: unknown): x is SyllabusMap => !!x && typeof x === 'object' && Array.isArray((x as SyllabusMap).topics);

/**
 * Builds the catalog from JSON modules keyed by file path (`../data/<id>.json`, `../data/<id>Map.json`).
 * Missing banks and maps are tolerated. Every question is copied with its `subject` set.
 */
export function buildCatalog(modules: Record<string, unknown>): Catalog {
  const banks: Record<string, Bank> = {};
  const maps: Record<string, SyllabusMap> = {};
  for (const [path, mod] of Object.entries(modules)) {
    const id = fileId(path);
    const data = unwrap(mod);
    if (id.endsWith('Map')) {
      if (isMap(data)) maps[id.slice(0, -3)] = data;
    } else if (isBank(data)) {
      banks[id] = data;
    }
  }
  const subjects: Subject[] = SUBJECT_META.map((m, order) => {
    const raw = banks[m.id];
    const bank: Bank | null = raw ? { ...raw, questions: raw.questions.map((q) => ({ ...q, subject: m.id })) } : null;
    const live = !m.alwaysComing && !!bank && bank.questions.length >= MIN_LIVE_QUESTIONS;
    return { id: m.id, name: m.name, short: m.short, weight: m.weight, order, status: live ? 'live' : 'coming', bank, map: maps[m.id] ?? null };
  });
  const live = subjects.filter((s) => s.status === 'live');
  const questions: Question[] = live.flatMap((s) => s.bank!.questions);
  const byId: Record<string, Question> = {};
  for (const q of questions) byId[q.id] = q;
  return { subjects, live, questions, byId };
}

const modules = import.meta.glob('../data/*.json', { eager: true }) as Record<string, unknown>;

/** The catalog of every subject bank present in src/data, built once. */
export const catalog: Catalog = buildCatalog(modules);

export function subjectById(c: Catalog, id: string): Subject | undefined {
  return c.subjects.find((s) => s.id === id);
}
