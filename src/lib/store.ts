import { useCallback, useEffect, useState } from 'react';
import type { AppState } from './types';

const KEY = 'prelims_state_v1';

function newId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return 'u-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
}

export function emptyState(): AppState {
  return {
    version: 1,
    userId: newId(),
    profile: null,
    diagnosticDone: false,
    answers: [],
    cards: {},
    bandHistory: [],
    events: [],
    plan: { minutes: 15, time: '07:00', place: '', set: false },
    sessions: [],
    lessonsDone: []
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as AppState;
    if (parsed.version !== 1) return emptyState();
    return { ...emptyState(), ...parsed };
  } catch {
    return emptyState();
  }
}

function saveState(s: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage full or unavailable: keep working in memory */
  }
}

export function useAppState(): [AppState, (fn: (s: AppState) => AppState) => void, () => void] {
  const [state, setState] = useState<AppState>(() => loadState());
  useEffect(() => saveState(state), [state]);
  const update = useCallback((fn: (s: AppState) => AppState) => setState((s) => fn(s)), []);
  const reset = useCallback(() => {
    const fresh = emptyState();
    setState(fresh);
  }, []);
  return [state, update, reset];
}
