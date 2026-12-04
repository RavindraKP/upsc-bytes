/* First run: Welcome, About you, Choose a start. Shown once, before Today (spec sections 1 to 3). */
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../app/context';
import { Button, Icon, Sheet, Wordmark } from '../components/ui';
import { daysUntil, practiceSet } from '../lib/model';
import type { AppState, Profile } from '../lib/types';
import { CheckRow, Chips, SwitchRow } from './forms';
import { SignInSheet } from './SignIn';

type Step = 'welcome' | 'about' | 'start';
type Attempt = Profile['attempt'];
type Hours = 'lt1' | '1to2' | '2to4' | 'gt4';
type Path = 'check' | 'practice' | 'learn';

const EXAM_DATE = '2027-05-23';
const MINUTES_FOR: Record<Hours, 5 | 15 | 45> = { lt1: 15, '1to2': 15, '2to4': 45, gt4: 45 };

function Illustration() {
  return (
    <svg className="fr-art" viewBox="0 0 240 176" role="img" aria-label="A column and a drop of ink">
      <g fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="58" y="24" width="64" height="11" rx="3" />
        <rect x="65" y="35" width="50" height="7" rx="2" />
        <path d="M71 42v88M109 42v88" />
        <path d="M81 46v80M90 46v80M99 46v80" strokeWidth="1.5" stroke="var(--line-strong)" />
        <rect x="65" y="130" width="50" height="8" rx="2" />
        <rect x="58" y="138" width="64" height="10" rx="3" />
      </g>
      <path d="M24 156h192" stroke="var(--line-strong)" strokeWidth="2" strokeLinecap="round" />
      <path d="M176 52c-15 21-24 32-24 45a24 24 0 0 0 48 0c0-13-9-24-24-45z" fill="var(--ink)" />
      <path d="M163 98a13 13 0 0 0 9 12" fill="none" stroke="var(--marigold)" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="176" cy="156" rx="30" ry="5" fill="none" stroke="var(--marigold)" strokeWidth="2" />
    </svg>
  );
}

export function FirstRun() {
  const ctx = useApp();
  const { state, track, now } = ctx;
  const [step, setStep] = useState<Step>('welcome');
  const began = useRef(Date.now());
  const [coverOpen, setCoverOpen] = useState(false);
  const [signin, setSignin] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, [step]);

  useEffect(() => {
    track('viewed', 'screen', { screen: step === 'welcome' ? 'welcome' : step === 'about' ? 'about_you' : 'choose_start' });
  }, [step, track]);

  return (
    <div className="fr">
      {step === 'welcome' && (
        <Welcome
          days={daysUntil(EXAM_DATE, now)}
          canSignIn={ctx.cloudConfigured}
          onStart={() => { began.current = Date.now(); track('started', 'onboarding'); setStep('about'); }}
          onSignIn={() => setSignin(true)}
          onCoverage={() => setCoverOpen(true)}
        />
      )}
      {step === 'about' && <About state={state} onBack={() => setStep('welcome')} onDone={() => setStep('start')} />}
      {step === 'start' && <ChooseStart began={began.current} onBack={() => setStep('about')} />}

      <Sheet open={coverOpen} onClose={() => setCoverOpen(false)} title="What this app covers">
        <div className="stack">
          <p>Polity, History, Art and Culture, Geography, Economy, Environment, Science and Technology.</p>
          <p className="muted">Current affairs and CSAT are coming soon.</p>
          <p className="muted">Questions and explanations are in English.</p>
          <Button variant="secondary" block onClick={() => setCoverOpen(false)}>Close</Button>
        </div>
      </Sheet>
      <SignInSheet open={signin} trigger="welcome" onClose={() => setSignin(false)} />
    </div>
  );
}

/* ---------- 1. Welcome ---------- */
function Welcome({ days, canSignIn, onStart, onSignIn, onCoverage }: { days: number; canSignIn: boolean; onStart: () => void; onSignIn: () => void; onCoverage: () => void }) {
  return (
    <>
      <div className="fr-body fr-welcome">
        <Wordmark size={30} />
        <div className="fr-hero">
          <Illustration />
          <span className="pill pill-marigold fr-countdown">{days} {days === 1 ? 'day' : 'days'} to Prelims, 23 May 2027</span>
          <h1 className="fr-title">Know where you stand. Know what to do next.</h1>
          <p className="fr-lead">A short check shows where you stand in Prelims. Then each day tells you what to do next.</p>
          <p className="faint">Polity, History, Art and Culture, Geography, Economy, Environment, Science and Technology. Current affairs and CSAT are coming soon.</p>
          <p className="faint">Questions and explanations are in English.</p>
        </div>
      </div>
      <div className="fr-cta">
        <Button size="lg" block onClick={onStart}>Get started</Button>
        {canSignIn && <Button variant="secondary" block onClick={onSignIn}>I already have an account</Button>}
        <Button variant="ghost" block onClick={onCoverage}>What this app covers</Button>
        <p className="faint fr-foot">Free to start. No card needed.</p>
      </div>
    </>
  );
}

/* ---------- 2. About you ---------- */
function About({ state, onBack, onDone }: { state: AppState; onBack: () => void; onDone: () => void }) {
  const { update, track } = useApp();
  const p = state.profile;
  const [attempt, setAttempt] = useState<Attempt | ''>(p?.attempt ?? '');
  const [working, setWorking] = useState<'yes' | 'no' | ''>(p ? (p.working ? 'yes' : 'no') : '');
  const [hours, setHours] = useState<Hours | ''>(() => {
    const h = p?.hours;
    return h === 'lt1' || h === '1to2' || h === '2to4' || h === 'gt4' ? h : '';
  });
  const [adult, setAdult] = useState(false);
  const [share, setShare] = useState(state.consent.analytics === true);
  const [whatOpen, setWhatOpen] = useState(false);

  const missing = !attempt ? 'Choose how many attempts you have had.'
    : !working ? 'Say whether you are working.'
    : !hours ? 'Choose how much time you can give on a normal day.'
    : !adult ? 'Confirm that you are 18 or older.'
    : '';

  function next() {
    if (missing || !attempt || !working || !hours) return;
    update((s) => ({
      ...s,
      profile: { ...s.profile, examDate: EXAM_DATE, attempt, hours, medium: 'English', working: working === 'yes' },
      plan: { ...s.plan, minutes: MINUTES_FOR[hours] },
      consent: { analytics: share }
    }));
    track('set', 'profile', { attempt, working: working === 'yes', hours });
    track('consented', 'analytics', { accepted: share });
    onDone();
  }

  return (
    <>
      <div className="fr-body">
        <div className="fr-top">
          <Button variant="ghost" size="sm" icon="back" onClick={onBack}>Back</Button>
          <span className="pill">Step 1 of 2</span>
        </div>
        <h1 className="fr-h">Tell us a little about you</h1>
        <p className="muted fr-sub">This takes under a minute. You can change any answer later in Settings.</p>

        <div className="stack-lg fr-form">
          <div className="field">
            <span className="field-label" id="q-attempt">How many times have you taken Prelims?</span>
            <Chips<Attempt> label="How many times have you taken Prelims?" value={attempt} onChange={setAttempt} columns={3}
              options={[{ value: '1', label: 'This is my first' }, { value: '2', label: 'Second' }, { value: '3+', label: 'Third or more' }]} />
          </div>
          <div className="field">
            <span className="field-label">Are you working?</span>
            <Chips<'yes' | 'no'> label="Are you working?" value={working} onChange={setWorking}
              options={[{ value: 'yes', label: 'Yes, I work' }, { value: 'no', label: 'No, I study full time' }]} />
          </div>
          <div className="field">
            <span className="field-label">How much time can you give on a normal day?</span>
            <Chips<Hours> label="How much time can you give on a normal day?" value={hours} onChange={setHours}
              options={[
                { value: 'lt1', label: 'Under 1 hour' }, { value: '1to2', label: '1 to 2 hours' },
                { value: '2to4', label: '2 to 4 hours' }, { value: 'gt4', label: 'More than 4 hours' }
              ]} />
          </div>

          <p className="fr-fixed"><Icon name="target" size={18} /> Your exam: Prelims, 23 May 2027.</p>

          <div className="stack">
            <CheckRow checked={adult} onChange={setAdult}>I am 18 or older.</CheckRow>
            <SwitchRow label="Share anonymous usage data to help us improve the app." checked={share} onChange={setShare}
              text={<button type="button" className="linkbtn" onClick={() => setWhatOpen(true)}>What we collect</button>} />
          </div>
        </div>
      </div>

      <div className="fr-cta">
        <Button size="lg" block disabled={!!missing} onClick={next}>Continue</Button>
        <p className="faint fr-foot" aria-live="polite">{missing}</p>
      </div>

      <Sheet open={whatOpen} onClose={() => setWhatOpen(false)} title="What we collect">
        <div className="stack">
          <ul className="plain-list">
            <li>Which screens you open.</li>
            <li>Your answers and how long they take.</li>
          </ul>
          <p className="muted">No names, no question text and no notes. The app works the same if this is off.</p>
          <Button variant="secondary" block onClick={() => setWhatOpen(false)}>Close</Button>
        </div>
      </Sheet>
    </>
  );
}

/* ---------- 3. Choose a start ---------- */
function ChooseStart({ began, onBack }: { began: number; onBack: () => void }) {
  const ctx = useApp();
  const { catalog, state, update, track, now } = ctx;
  const live = [...catalog.live].sort((a, b) => a.order - b.order);
  const hasQuestions = live.length > 0;
  const recommended: Path = !hasQuestions || state.profile?.attempt === '1' ? 'learn' : 'check';
  const [path, setPath] = useState<Path>(recommended);
  const topWeight = [...live].sort((a, b) => b.weight - a.weight)[0]?.id ?? '';
  const [subject, setSubject] = useState(topWeight);

  function choose(p: Path) {
    setPath(p);
  }

  function go() {
    update((s) => ({ ...s, firstRunDone: true, startPath: path }));
    track('set', 'start_path', { path, recommended: path === recommended });
    track('completed', 'onboarding', { durationMs: Date.now() - began });
    if (path === 'check') {
      const name = live.find((s) => s.id === subject)?.name ?? 'your subject';
      track('started', 'session', { kind: 'check', subject, planned: 12, entry: 'onboarding' });
      ctx.start({ kind: 'check', mode: 'practice', title: `Check: ${name}`, subject });
    } else if (path === 'practice') {
      const qids = practiceSet(catalog, state, 'daily', {}, Math.random, now).slice(0, 10).map((q) => q.id);
      track('started', 'session', { kind: 'daily', planned: qids.length, entry: 'onboarding' });
      ctx.start({ kind: 'daily', mode: 'practice', title: 'Practice', qids: qids.length ? qids : undefined });
    } else {
      ctx.setTab('learn');
    }
  }

  const cards: { id: Path; title: string; text: string }[] = [
    { id: 'check', title: 'Check where I stand', text: '12 questions in one subject, about 10 minutes. Marks count. Explanations after every answer.' },
    { id: 'practice', title: 'Practise', text: 'A short mixed set of 10 questions. Marks count.' },
    { id: 'learn', title: 'Learn first', text: 'Pick a topic, read the key facts, and try questions when you are ready. No test now.' }
  ];
  const shown = hasQuestions ? cards : cards.filter((c) => c.id === 'learn');

  return (
    <>
      <div className="fr-body">
        <div className="fr-top">
          <Button variant="ghost" size="sm" icon="back" onClick={onBack}>Back</Button>
          <span className="pill">Step 2 of 2</span>
        </div>
        <h1 className="fr-h">How would you like to begin?</h1>
        {!hasQuestions && <p className="muted fr-sub">Questions are on the way.</p>}

        <div className="stack fr-cards" role="radiogroup" aria-label="How would you like to begin?">
          {shown.map((c) => {
            const on = path === c.id;
            return (
              <div key={c.id} className="fr-opt">
                <button type="button" role="radio" aria-checked={on} className={`choice fr-choice ${on ? 'on' : ''}`} onClick={() => choose(c.id)}>
                  <span className="choice-main">
                    <span className="choice-title">{c.title} {c.id === recommended && <span className="pill pill-marigold fr-rec">Recommended for you</span>}</span>
                    <span className="choice-sub">{c.text}</span>
                  </span>
                  <span className={`fr-tick ${on ? 'on' : ''}`} aria-hidden="true">{on && <Icon name="check" size={16} />}</span>
                </button>
                {c.id === 'check' && (
                  <div className={`fr-expand ${on ? 'open' : ''}`} aria-hidden={!on} {...(on ? {} : ({ inert: '' } as Record<string, string>))}>
                    <div className="fr-expand-inner">
                      <span className="field-label">Pick a subject you have studied</span>
                      <Chips label="Subject for your check" value={subject} onChange={setSubject} columns={2}
                        options={live.map((s) => ({ value: s.id, label: s.name }))} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="fr-cta">
        <Button size="lg" block disabled={path === 'check' && !subject} onClick={go}>Start</Button>
      </div>
    </>
  );
}
