import { Suspense, lazy, useEffect, useState } from 'react';
import { useAppState } from './lib/store';
import { track } from './lib/analytics';
import { Diagnostic, Onboarding } from './screens';
import { Home, Lessons, Plan, Progress, Revise, Session, SessionSpec } from './screens/Core';

// The map loads its graph library only when the tab is opened, keeping the first load small.
const MapScreen = lazy(() => import('./screens/MapScreen'));

type Tab = 'home' | 'plan' | 'map' | 'revise' | 'progress';
type View = Tab | 'lessons' | 'session';

const TAB_LABEL: Record<Tab, string> = { home: 'Home', plan: 'Plan', map: 'Map', revise: 'Revise', progress: 'Progress' };

export default function App() {
  const [state, update, reset] = useAppState();
  const [view, setView] = useState<View>('home');
  const [returnTo, setReturnTo] = useState<View>('home');
  const [spec, setSpec] = useState<SessionSpec>({ kind: 'daily' });
  const [sessionKey, setSessionKey] = useState(0);
  // Stays true through the diagnostic summary, even after diagnosticDone is saved.
  const [inDiagnostic, setInDiagnostic] = useState(() => !state.diagnosticDone);

  useEffect(() => {
    update((s) => track(s, 'app_opened'));
  }, [update]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view, sessionKey]);

  function start(next: SessionSpec) {
    if (view !== 'session') setReturnTo(view);
    setSpec(next);
    setSessionKey((k) => k + 1);
    update((s) => track(s, 'session_started', { kind: next.kind, topic: next.topicId ?? null, pattern: next.pattern ?? null }));
    setView('session');
  }

  function go(v: string) {
    const target = v as View;
    if (target !== view) update((s) => track(s, 'view_opened', { view: target }));
    setView(target);
  }

  let body;
  if (!state.profile) body = <Onboarding update={update} />;
  else if (inDiagnostic || !state.diagnosticDone)
    body = <Diagnostic state={state} update={update} onDone={() => { setInDiagnostic(false); setView('home'); }} />;
  else if (view === 'session')
    body = <Session key={sessionKey} state={state} update={update} spec={spec} onDone={(next) => (next ? start(next) : setView(returnTo))} />;
  else if (view === 'map')
    body = (
      <Suspense fallback={<p className="hint">Loading the map…</p>}>
        <MapScreen state={state} onPractise={(topicId, label) => start({ kind: 'topic', topicId, label: `Topic: ${label}` })} />
      </Suspense>
    );
  else if (view === 'plan') body = <Plan state={state} update={update} go={go} />;
  else if (view === 'lessons') body = <Lessons state={state} update={update} start={start} />;
  else if (view === 'revise') body = <Revise state={state} start={start} />;
  else if (view === 'progress') body = <Progress state={state} onReset={() => { reset(); setInDiagnostic(true); setView('home'); }} />;
  else body = <Home state={state} start={start} go={go} />;

  const showNav = state.profile && state.diagnosticDone && !inDiagnostic && view !== 'session';
  const activeTab: Tab | null = view === 'lessons' ? null : (view as Tab);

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
            <button key={t} className={activeTab === t ? 'on' : ''} onClick={() => go(t)} aria-current={activeTab === t ? 'page' : undefined}>
              {TAB_LABEL[t]}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
