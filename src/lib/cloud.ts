import { useEffect, useState } from 'react';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Answer, AppState, Card, QuestionReport } from './types';
import { migrate } from './store';

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** False without keys; every function below then resolves harmlessly. */
export const cloudConfigured = !!URL && !!ANON;

const client: SupabaseClient | null = cloudConfigured ? createClient(URL!, ANON!) : null;

export interface CloudUser {
  id: string;
  email: string | null;
}
export interface CloudResult {
  ok: boolean;
  error?: string;
}

const NOT_CONFIGURED: CloudResult = { ok: false, error: 'Sign-in is not set up yet.' };
const fail = (e: unknown): CloudResult => ({ ok: false, error: e instanceof Error ? e.message : String(e) });

/** The signed-in user (or null) and whether the first check is still running. */
export function useAuth(): { user: CloudUser | null; loading: boolean; configured: boolean } {
  const [user, setUser] = useState<CloudUser | null>(null);
  const [loading, setLoading] = useState(cloudConfigured);
  useEffect(() => {
    if (!client) return;
    const toUser = (u: { id: string; email?: string } | null | undefined): CloudUser | null => (u ? { id: u.id, email: u.email ?? null } : null);
    client.auth.getSession().then(({ data }) => {
      setUser(toUser(data.session?.user));
      setLoading(false);
    }).catch(() => setLoading(false));
    const { data } = client.auth.onAuthStateChange((_e, session) => setUser(toUser(session?.user)));
    return () => data.subscription.unsubscribe();
  }, []);
  return { user, loading, configured: cloudConfigured };
}

export async function signInWithGoogle(): Promise<CloudResult> {
  if (!client) return NOT_CONFIGURED;
  try {
    const { error } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
    return error ? fail(error) : { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/** Emails a one-time code. */
export async function sendEmailCode(email: string): Promise<CloudResult> {
  if (!client) return NOT_CONFIGURED;
  try {
    const { error } = await client.auth.signInWithOtp({ email });
    return error ? fail(error) : { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function verifyEmailCode(email: string, code: string): Promise<CloudResult> {
  if (!client) return NOT_CONFIGURED;
  try {
    const { error } = await client.auth.verifyOtp({ email, token: code, type: 'email' });
    return error ? fail(error) : { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function signOut(): Promise<void> {
  try {
    await client?.auth.signOut();
  } catch {
    /* already signed out */
  }
}

/** The saved state for this user, or null when none exists or the cloud is off. */
/** Like loadCloud, but tells a failed read (ok: false) apart from "no saved progress yet"
 *  (ok: true, state: null), so callers never overwrite cloud data after a transient error. */
export async function loadCloudChecked(userId: string): Promise<{ ok: boolean; state: AppState | null }> {
  if (!client) return { ok: false, state: null };
  try {
    const { data, error } = await client.from('progress').select('state').eq('user_id', userId).maybeSingle();
    if (error) return { ok: false, state: null };
    return { ok: true, state: data?.state ? migrate(data.state) : null };
  } catch {
    return { ok: false, state: null };
  }
}

export async function loadCloud(userId: string): Promise<AppState | null> {
  if (!client) return null;
  try {
    const { data, error } = await client.from('progress').select('state').eq('user_id', userId).maybeSingle();
    if (error || !data?.state) return null;
    return migrate(data.state);
  } catch {
    return null;
  }
}

export async function saveCloud(userId: string, state: AppState): Promise<CloudResult> {
  if (!client) return NOT_CONFIGURED;
  try {
    const { error } = await client.from('progress').upsert({ user_id: userId, state, updated_at: new Date().toISOString() });
    return error ? fail(error) : { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function sendReport(userId: string, report: QuestionReport): Promise<CloudResult> {
  if (!client) return NOT_CONFIGURED;
  try {
    const { error } = await client.from('question_reports').insert({ user_id: userId, qid: report.qid, reason: report.reason, note: report.note, ts: new Date(report.ts).toISOString() });
    return error ? fail(error) : { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/** Removes everything stored for this user. */
export async function deleteCloudData(userId: string): Promise<CloudResult> {
  if (!client) return NOT_CONFIGURED;
  try {
    for (const table of ['progress', 'question_reports', 'push_subscriptions']) {
      const { error } = await client.from(table).delete().eq('user_id', userId);
      if (error) return fail(error);
    }
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/* ---------- Merging two copies of a student's state ---------- */

function unionBy<T>(a: T[], b: T[], key: (x: T) => string): T[] {
  const map = new Map<string, T>();
  for (const x of [...a, ...b]) if (!map.has(key(x))) map.set(key(x), x);
  return [...map.values()];
}

function mergeCards(a: Record<string, Card>, b: Record<string, Card>): Record<string, Card> {
  const out: Record<string, Card> = { ...a };
  for (const [qid, c] of Object.entries(b)) {
    const mine = out[qid];
    if (!mine) {
      out[qid] = c;
      continue;
    }
    const later = c.due > mine.due ? c : mine;
    out[qid] = { ...later, misses: Math.max(mine.misses, c.misses), created: Math.min(mine.created, c.created), reason: later.reason ?? mine.reason ?? c.reason };
  }
  return out;
}

/**
 * Merges the device copy with the cloud copy without losing work: answers are the union by question and time,
 * cards keep the later due date and the larger counters, profile and settings come from the newer copy.
 */
export function mergeStates(local: AppState, remote: AppState): AppState {
  const newer = remote.updatedAt > local.updatedAt ? remote : local;
  const older = newer === local ? remote : local;
  const answers: Answer[] = unionBy(local.answers, remote.answers, (x) => `${x.qid}|${x.ts}`).sort((x, y) => x.ts - y.ts);
  return {
    ...newer,
    userId: local.userId,
    profile: newer.profile ?? older.profile,
    firstRunDone: local.firstRunDone || remote.firstRunDone,
    startPath: newer.startPath ?? older.startPath,
    consent: { analytics: newer.consent.analytics ?? older.consent.analytics },
    focusSubjects: newer.focusSubjects.length ? newer.focusSubjects : older.focusSubjects,
    answers,
    cards: mergeCards(local.cards, remote.cards),
    sessions: unionBy(local.sessions, remote.sessions, (x) => `${x.ts}|${x.kind}`).sort((x, y) => x.ts - y.ts),
    lessonsDone: [...new Set([...local.lessonsDone, ...remote.lessonsDone])],
    bookmarks: [...new Set([...local.bookmarks, ...remote.bookmarks])],
    reports: unionBy(local.reports, remote.reports, (x) => `${x.qid}|${x.ts}`),
    mocks: unionBy(local.mocks, remote.mocks, (x) => String(x.ts)).sort((x, y) => x.ts - y.ts),
    checkpoints: unionBy(local.checkpoints, remote.checkpoints, (x) => String(x.ts)).sort((x, y) => x.ts - y.ts),
    interest: newer.interest ?? older.interest,
    savePromptDismissed: local.savePromptDismissed || remote.savePromptDismissed,
    events: unionBy(local.events, remote.events, (x) => x.id).sort((x, y) => x.ts - y.ts).slice(-3000),
    updatedAt: Math.max(local.updatedAt, remote.updatedAt)
  };
}
