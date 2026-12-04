import { useCallback, useEffect, useState } from 'react';
import type { Answer, AppState } from './types';

export const KEY = 'upscbytes_state_v2';
export const OLD_KEY = 'prelims_state_v1';

function newId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return 'u-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
}

export function emptyState(): AppState {
  return {
    version: 2,
    userId: newId(),
    profile: null,
    firstRunDone: false,
    startPath: null,
    consent: { analytics: null },
    settings: { theme: 'system', textSize: 'normal', timed: false, language: 'en' },
    focusSubjects: [],
    answers: [],
    cards: {},
    sessions: [],
    plan: { minutes: 15, time: '07:00', place: '', set: false },
    lessonsDone: [],
    bookmarks: [],
    reports: [],
    mocks: [],
    checkpoints: [],
    interest: null,
    savePromptDismissed: false,
    events: [],
    mockDraft: null,
    updatedAt: 0
  };
}

type Loose = Record<string, unknown>;

/**
 * Turns whatever was stored (a v2 state, a v1 state, or junk) into a valid v2 state.
 * From v1: a finished diagnostic sets firstRunDone and startPath 'check'; old answers become Polity answers;
 * bandHistory and the old event format are dropped.
 */
export function migrate(raw: unknown): AppState {
  const base = emptyState();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Loose;
  if (r.version === 2) {
    const s = r as unknown as Partial<AppState>;
    return { ...base, ...s, version: 2, settings: { ...base.settings, ...s.settings }, consent: { ...base.consent, ...s.consent }, plan: { ...base.plan, ...s.plan } };
  }
  if (r.version === 1) {
    const old = r as Loose;
    const done = old.diagnosticDone === true;
    const answers = ((old.answers as Partial<Answer>[]) ?? []).map((a) => ({ subject: 'polity', changes: 0, eliminated: [], ...a })) as Answer[];
    return {
      ...base,
      userId: typeof old.userId === 'string' ? old.userId : base.userId,
      profile: (old.profile as AppState['profile']) ?? null,
      firstRunDone: done,
      startPath: done ? 'check' : null,
      answers,
      cards: (old.cards as AppState['cards']) ?? {},
      sessions: (old.sessions as AppState['sessions']) ?? [],
      plan: { ...base.plan, ...(old.plan as Partial<AppState['plan']>) },
      lessonsDone: (old.lessonsDone as string[]) ?? [],
      focusSubjects: done ? ['polity'] : [],
      updatedAt: Date.now()
    };
  }
  return base;
}

/** Reads the v2 state, or migrates the v1 state the first time, or starts fresh. */
export function loadState(): AppState {
  try {
    const v2 = localStorage.getItem(KEY);
    if (v2) return migrate(JSON.parse(v2));
    const v1 = localStorage.getItem(OLD_KEY);
    if (v1) return migrate(JSON.parse(v1));
  } catch {
    /* unreadable storage: start fresh */
  }
  return emptyState();
}

function saveState(s: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage full or unavailable: keep working in memory */
  }
}

/** [state, update, reset, replace]. `update` stamps updatedAt; `replace` swaps in a whole state (for example after a cloud merge). */
export function useAppState(): [AppState, (fn: (s: AppState) => AppState) => void, () => void, (s: AppState) => void] {
  const [state, setState] = useState<AppState>(() => loadState());
  useEffect(() => saveState(state), [state]);
  const update = useCallback((fn: (s: AppState) => AppState) => setState((s) => ({ ...fn(s), updatedAt: Date.now() })), []);
  const reset = useCallback(() => setState({ ...emptyState(), updatedAt: Date.now() }), []);
  const replace = useCallback((s: AppState) => setState(migrate(s)), []);
  return [state, update, reset, replace];
}
