import type { AppState, LearningEvent } from './types';

const MAX_LOCAL_EVENTS = 3000;

/** Launch verbs: the actor is the user, the verb is what they did, the object is what it was done to. */
export const VERBS = [
  'started', 'completed', 'presented', 'answered', 'viewed', 'reviewed', 'skipped', 'saved',
  'reported', 'set', 'opened', 'signed_in', 'consented', 'exported', 'deleted'
] as const;
export type Verb = (typeof VERBS)[number];

/** Keys that may carry question text or free text. They are never sent to analytics. */
const PRIVATE_KEYS = new Set(['note', 'text', 'stem', 'options', 'comment', 'email', 'name', 'message']);

function newId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return 'e-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
}

/** Copy of a record without free-text keys or long strings. */
function scrub(rec?: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rec ?? {})) {
    if (PRIVATE_KEYS.has(k)) continue;
    if (typeof v === 'string' && v.length > 60) continue;
    out[k] = v;
  }
  return out;
}

function forward(state: AppState, ev: LearningEvent): void {
  try {
    const key = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
    if (state.consent.analytics !== true || !key || typeof fetch !== 'function') return;
    const host = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || 'https://eu.i.posthog.com';
    const type = ev.object.split(':')[0];
    void fetch(`${host}/capture/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: key,
        event: `${ev.verb}_${type}`,
        distinct_id: state.userId,
        properties: { ...scrub(ev.result), ...scrub(ev.context), object: ev.object },
        timestamp: new Date(ev.ts).toISOString()
      }),
      keepalive: true
    }).catch(() => undefined);
  } catch {
    /* analytics must never break the app */
  }
}

/**
 * Appends a learning event and returns the new state (newest 3,000 kept).
 * `object` is "type" or "type:id", for example "question:pol-001".
 */
export function track(
  state: AppState,
  verb: Verb | string,
  object: string,
  result?: Record<string, unknown>,
  context?: Record<string, unknown>
): AppState {
  const ev: LearningEvent = { id: newId(), ts: Date.now(), verb, object, result, context };
  forward(state, ev);
  const events = [...state.events, ev];
  return { ...state, events: events.length > MAX_LOCAL_EVENTS ? events.slice(-MAX_LOCAL_EVENTS) : events };
}

let sessionId = '';
let sessionSeq = 0;
const num = (v: unknown) => (typeof v === 'number' ? v : 0);

/**
 * L6: `track` plus session_id, seq (per session, starting at 1), offline, app_version and content_version
 * in the event context. Use this from the app; `track` stays for plain calls.
 */
export function trackEvent(
  state: AppState,
  verb: Verb | string,
  object: string,
  result?: Record<string, unknown>,
  context?: Record<string, unknown>,
  meta: { appVersion?: string; contentVersion?: string; sessionId?: string; offline?: boolean } = {}
): AppState {
  if (!sessionId) {
    sessionId = newId();
    sessionSeq = state.events.reduce((m, e) => Math.max(m, num(e.context?.seq)), 0);
  }
  const sid = meta.sessionId ?? sessionId;
  sessionSeq += 1;
  const env = import.meta.env as Record<string, string | undefined>;
  const offline = meta.offline ?? (typeof navigator !== 'undefined' && navigator.onLine === false);
  return track(state, verb, object, result, {
    ...context,
    session_id: sid,
    seq: sessionSeq,
    offline,
    app_version: meta.appVersion ?? env.VITE_APP_VERSION ?? 'dev',
    content_version: meta.contentVersion ?? env.VITE_CONTENT_VERSION ?? '1'
  });
}

/** Test helper: start a new event session. */
export function resetEventSession(): void {
  sessionId = '';
  sessionSeq = 0;
}
