import { useEffect, useState } from 'react';
import { useAppState } from './lib/store';
import { track } from './lib/analytics';
import { Diagnostic, Home, Onboarding, Progress, Session, WeakSpots } from './screens';

type Tab = 'home' | 'weak' | 'progress';
type View = Tab | 'session';

export default function App() {
  const [state, update, reset] = useAppState();
  const [view, setView] = useState<View>('home');
  // Stays true through the diagnostic summary, even after diagnosticDone is saved.
  const [inDiagnostic, setInDiagnostic] = useState(() => !state.diagnosticDone);

  useEffect(() => {
    update((s) => track(s, 'app_opened'));
  }, [update]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  let body;
  if (!state.profile) body = <Onboarding update={update} />;
  else if (inDiagnostic || !state.diagnosticDone)
    body = <Diagnostic state={state} update={update} onDone={() => { setInDiagnostic(false); setView('home'); }} />;
  else if (view === 'session')
    body = <Session state={state} update={update} onDone={() => setView('home')} />;
  else if (view === 'weak') body = <WeakSpots state={state} onReview={() => startSession()} />;
  else if (view === 'progress') body = <Progress state={state} onReset={() => { reset(); setInDiagnostic(true); setView('home'); }} />;
  else body = <Home state={state} onStart={() => startSession()} go={(t) => setView(t)} />;

  function startSession() {
    update((s) => track(s, 'session_started'));
    setView('session');
  }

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
          {(['home', 'weak', 'progress'] as Tab[]).map((t) => (
            <button key={t} className={view === t ? 'on' : ''} onClick={() => setView(t)} aria-current={view === t ? 'page' : undefined}>
              {t === 'home' ? 'Home' : t === 'weak' ? 'Weak spots' : 'Progress'}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
