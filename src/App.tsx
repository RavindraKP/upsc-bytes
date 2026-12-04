/* The app frame: state, theme, tab routing, overlay stack, toast, offline banner, cloud sync and the first-run gate.
   Every screen reads this through useApp() (src/app/context.ts). */
import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import pkg from '../package.json';
import { Ctx, type AppCtx, type Overlay, type SessionSpec } from './app/context';
import { Button, IconButton, TabBar, Toast, Wordmark, type Tab } from './components/ui';
import { catalog } from './lib/catalog';
import { loadCloudChecked, mergeStates, saveCloud, useAuth } from './lib/cloud';
import { trackEvent } from './lib/events';
import { revisionQueue } from './lib/model';
import { useAppState } from './lib/store';
import { FirstRun } from './screens/FirstRun';
import { LessonPlayer } from './screens/Lesson';
import { Player } from './screens/Player';
import { Plans } from './screens/Plans';
import { Method, Progress } from './screens/Progress';
import { ReviseHub } from './screens/Revise';
import { Privacy, Settings, Terms } from './screens/Settings';
import { SIGNIN_FLAG, SignInSheet } from './screens/SignIn';
import { SubjectDetail } from './screens/Subject';
import { TestHub } from './screens/TestHub';
import { Today } from './screens/Today';
import { Learn, TopicView } from './screens/Learn';

const APP_VERSION = pkg.version;
const CONTENT_VERSION = `q${catalog.questions.length}`;
const TOAST_MS = 2600;
const SAVE_DELAY_MS = 2500;


interface OverlayEntry {
  id: number;
  overlay: Overlay;
}

/* ---------- Global error pattern (spec 0.5) ---------- */
interface BoundaryProps {
  children: ReactNode;
  onHome: () => void;
  onReport: (screen: string) => void;
  screen: string;
}
class Boundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onReport(this.props.screen);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="app-error" role="alert">
        <h2 className="page-title">Something went wrong on our side</h2>
        <p className="muted">Your answers are saved on this device.</p>
        <div className="stack app-error-actions">
          <Button size="lg" block onClick={() => this.setState({ failed: false })}>Try again</Button>
          <Button variant="ghost" block onClick={() => { this.setState({ failed: false }); this.props.onHome(); }}>Go to Today</Button>
        </div>
      </div>
    );
  }
}

function useOnline(): boolean {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}

export default function App() {
  const [state, update, reset, replace] = useAppState();
  const auth = useAuth();
  const online = useOnline();
  const [tab, setTabState] = useState<Tab>('today');
  const [stack, setStack] = useState<OverlayEntry[]>([]);
  const [toastText, setToastText] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [signinTrigger, setSigninTrigger] = useState<string | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const stackRef = useRef<OverlayEntry[]>([]);
  const nextId = useRef(1);
  const closing = useRef(false);
  const toastTimer = useRef<number | undefined>(undefined);
  const onlineRef = useRef(online);
  onlineRef.current = online;

  /* ----- clock: refreshed every 30 seconds and when the app comes back to the front ----- */
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = window.setInterval(tick, 30000);
    const vis = () => document.visibilityState === 'visible' && tick();
    document.addEventListener('visibilitychange', vis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', vis);
    };
  }, []);

  /* ----- theme and text size on <html> ----- */
  useLayoutEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = state.settings.theme === 'dark' || (state.settings.theme === 'system' && !!mq?.matches);
      root.dataset.theme = dark ? 'dark' : 'light';
      root.dataset.text = state.settings.textSize;
      root.lang = state.settings.language;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0e1116' : '#faf8f4');
    };
    apply();
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, [state.settings.theme, state.settings.textSize, state.settings.language]);

  /* ----- toast ----- */
  const toast = useCallback((text: string) => {
    setToastText(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastText(null), TOAST_MS);
  }, []);

  /* ----- events ----- */
  const track = useCallback<AppCtx['track']>((verb, object, result, context) => {
    update((s) => trackEvent(s, verb, object, result, context, { appVersion: APP_VERSION, contentVersion: CONTENT_VERSION, offline: !onlineRef.current }));
  }, [update]);

  /* ----- overlay stack, tied to the browser back button ----- */
  const commitStack = useCallback((next: OverlayEntry[]) => {
    stackRef.current = next;
    setStack(next);
  }, []);

  useEffect(() => {
    try { history.replaceState({ ov: 0 }, ''); } catch { /* history unavailable */ }
    const onPop = () => {
      closing.current = false;
      const depth = (history.state && typeof history.state.ov === 'number') ? history.state.ov : 0;
      if (depth < stackRef.current.length) commitStack(stackRef.current.slice(0, depth));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [commitStack]);

  const open = useCallback((o: Overlay) => {
    if (o.name === 'signin') {
      setSigninTrigger('settings');
      return;
    }
    const cur = stackRef.current;
    const top = cur[cur.length - 1];
    const entry: OverlayEntry = { id: nextId.current++, overlay: o };
    if (o.name === 'session' && top?.overlay.name === 'session') {
      commitStack([...cur.slice(0, -1), entry]); // a session that leads straight into another replaces it
      return;
    }
    try { history.pushState({ ov: cur.length + 1 }, ''); } catch { /* history unavailable */ }
    commitStack([...cur, entry]);
  }, [commitStack]);

  const close = useCallback(() => {
    const cur = stackRef.current;
    if (cur.length === 0 || closing.current) return;
    const top = cur[cur.length - 1].overlay;
    closing.current = true;
    window.setTimeout(() => { closing.current = false; }, 500);
    history.back();
    // If the browser could not go back (no history entry), pop the stack ourselves.
    window.setTimeout(() => {
      if (stackRef.current.length === cur.length) commitStack(cur.slice(0, -1));
    }, 120);
    // Offer to save progress once, after the first session is closed.
    const s = stateRef.current;
    if (top.name === 'session' && auth.configured && !auth.user && !s.savePromptDismissed && s.firstRunDone && (s.sessions.length > 0 || s.answers.length > 0)) {
      window.setTimeout(() => setSigninTrigger('first_result'), 350);
    }
  }, [auth.configured, auth.user, commitStack]);

  const setTab = useCallback((t: Tab) => {
    setTabState(t);
    const n = stackRef.current.length;
    if (n > 0) {
      closing.current = true;
      window.setTimeout(() => { closing.current = false; }, 500);
      history.go(-n);
      window.setTimeout(() => { if (stackRef.current.length === n) commitStack([]); }, 150);
    }
  }, [commitStack]);

  const start = useCallback((spec: SessionSpec) => open({ name: 'session', spec }), [open]);

  /* ----- cloud: merge once per sign-in, then save changes after a short pause ----- */
  const userId = auth.user?.id ?? null;
  const syncedFor = useRef<string | null>(null);
  const [cloudReady, setCloudReady] = useState(false);
  const lastSaved = useRef(0);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!userId) {
      syncedFor.current = null;
      setCloudReady(false);
      return;
    }
    if (syncedFor.current === userId) return;
    syncedFor.current = userId;
    void (async () => {
      const res0 = await loadCloudChecked(userId);
      if (!res0.ok) {
        // Read failed: do not save over the cloud copy. Try again shortly.
        syncedFor.current = null;
        window.setTimeout(() => setRetry((n) => n + 1), 15000);
        return;
      }
      const remote = res0.state;
      const local = stateRef.current;
      const merged = remote ? mergeStates(local, remote) : local;
      if (remote) replace(merged);
      lastSaved.current = merged.updatedAt;
      setCloudReady(true);
      const res = await saveCloud(userId, merged);
      let pending: string | null = null;
      try { pending = sessionStorage.getItem(SIGNIN_FLAG); sessionStorage.removeItem(SIGNIN_FLAG); } catch { /* ignore */ }
      if (pending !== null) {
        track('signed_in', 'account', { method: pending || 'google' });
        if (res.ok) toast('Signed in. Your progress is saved.');
      }
    })();
  }, [userId, replace, track, toast, retry]);

  useEffect(() => {
    if (!cloudReady || !userId || state.updatedAt === lastSaved.current) return;
    const id = window.setTimeout(() => {
      const snapshot = stateRef.current;
      void saveCloud(userId, snapshot).then((r) => { if (r.ok) lastSaved.current = snapshot.updatedAt; });
    }, SAVE_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [cloudReady, userId, state.updatedAt]);

  useEffect(() => {
    if (online && cloudReady) setNow(Date.now());
  }, [online, cloudReady]);

  /* ----- context for every screen ----- */
  const ctx = useMemo<AppCtx>(() => ({
    state, update, replace, reset, catalog, now, tab, setTab, open, close, start, toast, track,
    signedIn: !!userId, cloudConfigured: auth.configured
  }), [state, update, replace, reset, now, tab, setTab, open, close, start, toast, track, userId, auth.configured]);

  /* ----- keep the tab screens out of reach while an overlay covers them ----- */
  const tabsRef = useRef<HTMLDivElement>(null);
  const covered = stack.length > 0;
  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    if (covered) el.setAttribute('inert', ''); else el.removeAttribute('inert');
  }, [covered]);

  useEffect(() => { window.scrollTo(0, 0); }, [tab]);

  // After "Delete my account and data" the first-run screens return, so nothing may be left open above them.
  useEffect(() => {
    if (!state.firstRunDone && stackRef.current.length > 0) commitStack([]);
  }, [state.firstRunDone, commitStack]);

  const reportError = useCallback((screen: string) => track('presented', 'error', { screen, kind: 'render' }), [track]);
  const goHome = useCallback(() => setTab('today'), [setTab]);

  /* ----- first-run gate ----- */
  if (!state.firstRunDone) {
    return (
      <Ctx.Provider value={ctx}>
        <div className="app">
          <Boundary screen="first_run" onHome={goHome} onReport={reportError}><FirstRun /></Boundary>
          <Toast text={toastText} />
        </div>
      </Ctx.Provider>
    );
  }

  const dueToday = revisionQueue(catalog, state.cards, state.answers, now).cards.length;

  let screen: ReactNode;
  switch (tab) {
    case 'test': screen = <TestHub />; break;
    case 'revise': screen = <ReviseHub />; break;
    case 'progress': screen = <Progress />; break;
    case 'learn': screen = <Learn />; break;
    default: screen = <Today />;
  }

  return (
    <Ctx.Provider value={ctx}>
      <div className={`app has-tabs ${online ? '' : 'is-offline'}`}>
        <div ref={tabsRef} aria-hidden={covered || undefined}>
          {!online && <div className="offline-banner" role="status">You are offline. Your answers are saved on this device.</div>}
          <main className="main">
            <header className="topbar apptop">
              <Wordmark />
              <IconButton icon="user" label="Settings" onClick={() => open({ name: 'settings' })} />
            </header>
            <div className="screen" key={tab}>
              <Boundary key={tab} screen={tab} onHome={goHome} onReport={reportError}>{screen}</Boundary>
            </div>
          </main>
          <TabBar tab={tab} onTab={setTab} badges={{ revise: dueToday }} />
        </div>

        {stack.map((entry, i) => {
          const isTop = i === stack.length - 1;
          const o = entry.overlay;
          return (
            <div key={entry.id} className="overlay" hidden={!isTop} aria-hidden={!isTop || undefined}>
              <div className="overlay-wide">
                <Boundary screen={o.name} onHome={() => setTab('today')} onReport={reportError}>
                  {renderOverlay(o)}
                </Boundary>
              </div>
            </div>
          );
        })}

        <SignInSheet open={signinTrigger !== null} trigger={signinTrigger ?? 'settings'} onClose={() => setSigninTrigger(null)} />
        <Toast text={toastText} />
      </div>
    </Ctx.Provider>
  );
}

function renderOverlay(o: Overlay): ReactNode {
  switch (o.name) {
    case 'session': return <Player spec={o.spec} />;
    case 'subject': return <SubjectDetail subject={o.subject} />;
    case 'topic': return <TopicView subject={o.subject} topic={o.topic} />;
    case 'lesson': return <LessonPlayer lesson={o.lesson} />;
    case 'settings': return <Settings />;
    case 'plans': return <Plans />;
    case 'method': return <Method />;
    case 'privacy': return <Privacy />;
    case 'terms': return <Terms />;
    default: return null;
  }
}
