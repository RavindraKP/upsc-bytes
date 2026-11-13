import { Suspense, lazy, useEffect, useState } from 'react';
import { useAppState } from './lib/store';
import { track } from './lib/analytics';
import { Diagnostic, Home, Onboarding, Progress, Session, WeakSpots } from './screens';

// The map loads its graph library only when the tab is opened, keeping the first load small.
const MapScreen = lazy(() => import('./screens/MapScreen'));

type Tab = 'home' | 'map' | 'weak' | 'progress';
type View = Tab | 'session';
type Focus = { topicId: string; label: string } | undefined;

const TAB_LABEL: Record<Tab, string> = { home: 'Home', map: 'Map', weak: 'Weak spots', progress: 'Progress' };

export default function App() {
  const [state, update, reset] = useAppState();
  const [view, setView] = useState<View>('home');
  const [focus, setFocus] = useState<Focus>(undefined);
  // Stays true through the diagnostic summary, even after diagnosticDone is saved.
  const [inDiagnostic, setInDiagnostic] = useState(() => !state.diagnosticDone);

  useEffect(() => {
    update((s) => track(s, 'app_opened'));
  }, [update]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  function startSession(f?: Focus) {
    setFocus(f);
    update((s) => track(s, 'session_started', { focus_topic: f?.topicId ?? null }));
    setView('session');
  }

  function openTab(t: Tab) {
    if (t !== view) update((s) => track(s, 'tab_opened', { tab: t }));
    setView(t);
  }

  let body;
  if (!state.profile) body = <Onboarding update={update} />;
  else if (inDiagnostic || !state.diagnosticDone)
    body = <Diagnostic state={state} update={update} onDone={() => { setInDiagnostic(false); setView('home'); }} />;
  else if (view === 'session')
    body = <Session key={focus?.topicId ?? 'daily'} state={state} update={update} focus={focus} onDone={() => setView(focus ? 'map' : 'home')} />;
  else if (view === 'map')
    body = (
      <Suspense fallback={<p className="hint">Loading the map…</p>}>
        <MapScreen state={state} onPractise={(topicId, label) => startSession({ topicId, label })} />
      </Suspense>
    );
  else if (view === 'weak') body = <WeakSpots state={state} onReview={() => startSession()} />;
  else if (view === 'progress') body = <Progress state={state} onReset={() => { reset(); setInDiagnostic(true); setView('home'); }} />;
  else body = <Home state={state} onStart={() => startSession()} go={(t) => openTab(t)} />;

  const showNav = state.profile && state.diagnosticDone && !inDiagnostic && view !== 'session';

  return (
    <div className="app">
      <header className="top">
        <span className="brand">Prelims Readiness</span>
        <span className="tag">Polity · beta</span>
      </header>
      <main>{body}</main>
      {showNav && (
        <nav className="tabs" aria-label="Main">
          {(Object.keys(TAB_LABEL) as Tab[]).map((t) => (
            <button key={t} className={view === t ? 'on' : ''} onClick={() => openTab(t)} aria-current={view === t ? 'page' : undefined}>
              {TAB_LABEL[t]}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
