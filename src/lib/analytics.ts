import type { AppState } from './types';

const MAX_LOCAL_EVENTS = 1000;
const KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
const HOST = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || 'https://us.i.posthog.com';

/**
 * Records a product event. Always kept on the device (capped);
 * also sent to PostHog when VITE_POSTHOG_KEY is set.
 */
export function track(state: AppState, name: string, props?: Record<string, unknown>): AppState {
  const ev = { name, ts: Date.now(), props };
  if (KEY) {
    try {
      fetch(`${HOST}/capture/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: KEY,
          event: name,
          distinct_id: state.userId,
          properties: { ...props, app_version: '0.1.0', subject: 'polity' },
          timestamp: new Date(ev.ts).toISOString()
        }),
        keepalive: true
      }).catch(() => undefined);
    } catch {
      /* never let analytics break the app */
    }
  }
  const events = [...state.events, ev];
  return { ...state, events: events.length > MAX_LOCAL_EVENTS ? events.slice(-MAX_LOCAL_EVENTS) : events };
}
