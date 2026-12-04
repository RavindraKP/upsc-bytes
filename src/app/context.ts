/* Shared app frame contract. Every screen receives `ctx` and uses it to read state,
   change state, navigate and start sessions. App.tsx implements this.
   Screen files and their exported components are listed in docs/dev/ui-contract.md. */
import { createContext, useContext } from 'react';
import type { AppState, Catalog, SessionKind } from '../lib/types';
import type { Tab } from '../components/ui';

/** What a question session should contain and how it should behave. */
export interface SessionSpec {
  kind: SessionKind;
  /** practice: instant feedback; mock: timed, feedback at the end; revise: memory-ladder review */
  mode: 'practice' | 'mock' | 'revise';
  title: string;
  subject?: string;
  topic?: string;
  /** Pre-chosen question ids. If omitted, the player builds the set from kind, subject and topic. */
  qids?: string[];
  /** Seconds allowed for the whole session (mock only). */
  timeLimitSec?: number;
}

/** Full-screen views that sit above the tabs. */
export type Overlay =
  | { name: 'session'; spec: SessionSpec }
  | { name: 'subject'; subject: string }
  | { name: 'topic'; subject: string; topic: string }
  | { name: 'lesson'; lesson: string }
  | { name: 'settings' }
  | { name: 'plans' }
  | { name: 'method' }
  | { name: 'privacy' }
  | { name: 'terms' }
  | { name: 'signin' };

export interface AppCtx {
  state: AppState;
  update: (fn: (s: AppState) => AppState) => void;
  replace: (s: AppState) => void;
  reset: () => void;
  catalog: Catalog;
  /** Current time in ms. Use this, never Date.now(), so tests can move the clock. */
  now: number;
  tab: Tab;
  setTab: (t: Tab) => void;
  /** Open a full-screen view; `close` returns to the tab underneath. */
  open: (o: Overlay) => void;
  close: () => void;
  /** Start a question session (shorthand for open({ name: 'session', spec })). */
  start: (spec: SessionSpec) => void;
  toast: (text: string) => void;
  /** Record a learning event (wraps lib/events track). */
  track: (verb: string, object: string, result?: Record<string, unknown>, context?: Record<string, unknown>) => void;
  signedIn: boolean;
  cloudConfigured: boolean;
}

export const Ctx = createContext<AppCtx | null>(null);
export function useApp(): AppCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp outside provider');
  return c;
}
