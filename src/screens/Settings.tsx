/* Settings, Privacy notice and Terms (spec section 15). Opened from the avatar in the top bar. */
import { useState, type ReactNode } from 'react';
import { useApp } from '../app/context';
import pkg from '../../package.json';
import { Button, Row, Section, Segmented, Sheet } from '../components/ui';
import { deleteCloudData, sendReport, signOut, useAuth } from '../lib/cloud';
import { reminderIcs } from '../lib/model';
import { KEY, OLD_KEY } from '../lib/store';
import type { AppSettings, Profile, QuestionReport } from '../lib/types';
import { Chips, Field, OverlayBar, SwitchRow } from './forms';

type Hours = 'lt1' | '1to2' | '2to4' | 'gt4';

function download(name: string, mime: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Item({ title, help, children }: { title: string; help?: ReactNode; children?: ReactNode }) {
  return (
    <div className="set-item">
      <div className="set-head"><span className="set-title">{title}</span></div>
      {help && <p className="faint set-help">{help}</p>}
      {children}
    </div>
  );
}

export function Settings() {
  const ctx = useApp();
  const { state, update, track, toast, close, open } = ctx;
  const auth = useAuth();
  const online = typeof navigator === 'undefined' ? true : navigator.onLine;
  const profile = state.profile;
  const [name, setName] = useState(profile?.name ?? '');
  const [whatOpen, setWhatOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [note, setNote] = useState<null | 'feedback' | 'problem'>(null);

  const setSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    update((s) => ({ ...s, settings: { ...s.settings, [key]: value } }));
    track('set', 'setting', { key, value: String(value) });
    toast('Saved');
  };
  const setProfile = (patch: Partial<Profile>, key: string, value?: string | boolean) => {
    update((s) => ({
      ...s,
      profile: { examDate: '2027-05-23', attempt: '1', hours: '1to2', medium: 'English', working: false, ...s.profile, ...patch }
    }));
    track('set', 'setting', value === undefined ? { key } : { key, value });
    toast('Saved');
  };

  /* ----- reminder ----- */
  const setReminder = (enabled: boolean, time = state.plan.time) => {
    update((s) => ({ ...s, plan: { ...s.plan, set: enabled, time } }));
    track('set', 'reminder', { enabled, time });
    toast('Saved');
  };
  const addToCalendar = () => {
    download('upsc-bytes-reminder.ics', 'text/calendar', reminderIcs(state.plan, profile?.examDate ?? '2027-05-23'));
    toast('Calendar file saved. Open it to add the daily reminder.');
  };

  /* ----- data ----- */
  const exportData = () => {
    download('upsc-bytes-data.json', 'application/json', JSON.stringify(state, null, 2));
    track('exported', 'data');
    toast('Your data was saved to a file.');
  };
  const doDelete = async () => {
    setDeleting(true);
    setDeleteError('');
    if (auth.user) {
      const r = await deleteCloudData(auth.user.id);
      if (!r.ok) {
        setDeleting(false);
        setDeleteError('We could not reach our servers. Connect to the internet and try again. Nothing was deleted.');
        return;
      }
      await signOut();
    }
    track('deleted', 'account', { scope: auth.user ? 'device_and_cloud' : 'device' });
    try { localStorage.removeItem(KEY); localStorage.removeItem(OLD_KEY); } catch { /* storage unavailable */ }
    setDeleting(false);
    setDeleteOpen(false);
    ctx.setTab('today');
    ctx.reset();
  };

  const consent = state.consent.analytics === true;

  return (
    <div className="screen settings ov-page">
      <OverlayBar title="Settings" onBack={close} />

      <Section title="Account">
        <div className="list">
          <Row icon="user" title={auth.user ? 'Signed in' : 'Not signed in'}
            sub={auth.user ? auth.user.email ?? 'Your progress is saved to your account.' : 'Saved on this device only'} />
          {ctx.cloudConfigured && !auth.user && (
            <div className="set-item">
              <Button variant="secondary" block disabled={!online} onClick={() => open({ name: 'signin' })}>Sign in</Button>
              {!online && <p className="faint set-help">Needs a connection.</p>}
            </div>
          )}
          {auth.user && (
            <div className="set-item">
              <Button variant="secondary" block onClick={async () => { await signOut(); toast('Signed out. Your progress stays on this device.'); }}>Sign out</Button>
            </div>
          )}
        </div>
      </Section>

      <Section title="Profile">
        <div className="list">
          <Item title="First name (optional)" help="Used only to shape your plan.">
            <input className="input" aria-label="First name" autoComplete="given-name" maxLength={30} value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => { const n = name.trim(); if (n !== (profile?.name ?? '')) setProfile({ name: n || undefined }, 'name'); }} />
          </Item>
          <Item title="How many times have you taken Prelims?">
            <Chips<Profile['attempt']> label="Prelims attempts" columns={3} value={profile?.attempt ?? ''}
              onChange={(v) => setProfile({ attempt: v }, 'attempt', v)}
              options={[{ value: '1', label: 'This is my first' }, { value: '2', label: 'Second' }, { value: '3+', label: 'Third or more' }]} />
          </Item>
          <Item title="Are you working?">
            <Chips<'yes' | 'no'> label="Working" value={profile ? (profile.working ? 'yes' : 'no') : ''}
              onChange={(v) => setProfile({ working: v === 'yes' }, 'working', v === 'yes')}
              options={[{ value: 'yes', label: 'Yes, I work' }, { value: 'no', label: 'No, I study full time' }]} />
          </Item>
          <Item title="Time on a normal day">
            <Chips<Hours> label="Time per day" value={(profile?.hours as Hours) ?? ''}
              onChange={(v) => setProfile({ hours: v }, 'hours', v)}
              options={[{ value: 'lt1', label: 'Under 1 hour' }, { value: '1to2', label: '1 to 2 hours' }, { value: '2to4', label: '2 to 4 hours' }, { value: 'gt4', label: 'More than 4 hours' }]} />
          </Item>
        </div>
      </Section>

      <Section title="Exam date">
        <div className="list">
          <Item title="Prelims date" help="Change this only if UPSC moves the exam.">
            <input className="input" type="date" aria-label="Prelims date" value={profile?.examDate ?? '2027-05-23'}
              onChange={(e) => { if (e.target.value) setProfile({ examDate: e.target.value }, 'exam_date'); }} />
          </Item>
        </div>
      </Section>

      <Section title="Daily goal and reminder">
        <div className="list">
          <Item title="Daily goal">
            <Segmented<'5' | '15' | '45'> label="Daily goal" value={String(state.plan.minutes) as '5' | '15' | '45'}
              onChange={(v) => { update((s) => ({ ...s, plan: { ...s.plan, minutes: Number(v) as 5 | 15 | 45 } })); track('set', 'setting', { key: 'daily_goal', value: Number(v) }); toast('Saved'); }}
              options={[{ value: '5', label: 'Quick, 5 min' }, { value: '15', label: 'Standard, 15 min' }, { value: '45', label: 'Deep, 45 min' }]} />
          </Item>
          <div className="set-item">
            <SwitchRow label="Daily reminder" checked={state.plan.set} onChange={(v) => setReminder(v)}
              text="Add the reminder to your calendar so your phone alerts you at this time." />
            {state.plan.set && (
              <div className="stack set-reminder">
                <Field label="Reminder time" htmlFor="set-time">
                  <input id="set-time" className="input" type="time" value={state.plan.time} onChange={(e) => e.target.value && setReminder(true, e.target.value)} />
                </Field>
                <Button variant="secondary" block icon="clock" onClick={addToCalendar}>Add to my calendar</Button>
              </div>
            )}
          </div>
        </div>
      </Section>

      <Section title="Display">
        <div className="list">
          <Item title="Theme">
            <Segmented<AppSettings['theme']> label="Theme" value={state.settings.theme} onChange={(v) => setSetting('theme', v)}
              options={[{ value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
          </Item>
          <Item title="Text size">
            <Segmented<AppSettings['textSize']> label="Text size" value={state.settings.textSize} onChange={(v) => setSetting('textSize', v)}
              options={[{ value: 'normal', label: 'Normal' }, { value: 'large', label: 'Large' }]} />
            <p className="set-preview">The Preamble opens with the words "We, the people of India".</p>
          </Item>
          <Item title="Language" help="Questions and explanations are in English. Hindi will be added only after Hindi-medium teachers have reviewed it." />
        </div>
      </Section>

      <Section title="Privacy and analytics">
        <div className="list">
          <div className="set-item">
            <SwitchRow label="Share anonymous usage data" checked={consent}
              onChange={(v) => { update((s) => ({ ...s, consent: { analytics: v } })); track('consented', 'analytics', { accepted: v }); toast('Saved'); }}
              text="The app works the same if this is off. We never collect question text, notes, contacts or location." />
          </div>
          <Row title="What we collect" onClick={() => setWhatOpen(true)} />
          <Row title="Privacy notice" onClick={() => open({ name: 'privacy' })} />
          <Row title="Terms of use" onClick={() => open({ name: 'terms' })} />
        </div>
      </Section>

      <Section title="Your data">
        <div className="list">
          <Item title="Export my data" help="A JSON file with your answers, weak spots, sessions and settings.">
            <Button variant="secondary" block onClick={exportData}>Export my data</Button>
          </Item>
          <Item title="Delete my account and data" help={auth.user && !online ? 'Needs a connection to delete from our servers.' : undefined}>
            <Button variant="danger" block onClick={() => { setDeleteError(''); setDeleteOpen(true); }}>Delete my account and data</Button>
          </Item>
        </div>
      </Section>

      <Section title="Support">
        <div className="list">
          <Item title="Feeling stressed about your preparation?">
            <p className="muted">Tele-MANAS, <a className="link" href="tel:14416">14416</a>, is free and open every day.</p>
          </Item>
          <Row title="Send feedback" sub={!online && auth.user ? 'Needs a connection to send. Saved on this device until then.' : undefined}
            onClick={() => { setNote('feedback'); track('opened', 'support', { where: 'feedback' }); }} />
          <Row title="Report a problem" onClick={() => { setNote('problem'); track('opened', 'support', { where: 'problem' }); }} />
        </div>
      </Section>

      <Section title="Plans">
        <div className="list"><Row icon="spark" title="Plans" sub="Free to try. Paid plans are not open yet." onClick={() => open({ name: 'plans' })} /></div>
      </Section>

      <Section title="About">
        <div className="list">
          <Row title="App version" value={pkg.version} />
          <Row title="Content version" value={`${ctx.catalog.questions.length} questions`} />
          <Row title="How the score works" onClick={() => open({ name: 'method' })} />
        </div>
      </Section>

      <Sheet open={whatOpen} onClose={() => setWhatOpen(false)} title="What we collect">
        <div className="stack">
          <ul className="plain-list">
            <li>Which screens you open.</li>
            <li>Your answers and how long they take.</li>
          </ul>
          <p className="muted">No names, no question text and no notes. This is sent only when the switch above is on.</p>
          <Button variant="secondary" block onClick={() => setWhatOpen(false)}>Close</Button>
        </div>
      </Sheet>

      <Sheet open={deleteOpen} onClose={() => !deleting && setDeleteOpen(false)} title="Delete everything?">
        <div className="stack">
          <p>This deletes your answers, weak spots and account from this device and from our servers. It cannot be undone.</p>
          {deleteError && <p className="field-error" role="alert">{deleteError}</p>}
          <Button size="lg" block disabled={deleting} onClick={() => setDeleteOpen(false)}>Keep my data</Button>
          <Button variant="danger" block disabled={deleting} onClick={doDelete}>{deleting ? 'Deleting' : 'Delete everything'}</Button>
        </div>
      </Sheet>

      <NoteSheet kind={note} onClose={() => setNote(null)} />
    </div>
  );
}

/** Feedback and problem reports. Kept on the device, and sent when signed in and online. */
function NoteSheet({ kind, onClose }: { kind: null | 'feedback' | 'problem'; onClose: () => void }) {
  const { update, toast, track } = useApp();
  const auth = useAuth();
  const [text, setText] = useState('');
  const send = async () => {
    const report: QuestionReport = { qid: kind === 'feedback' ? 'app:feedback' : 'app:problem', reason: 'other', note: text.trim().slice(0, 1000), ts: Date.now() };
    update((s) => ({ ...s, reports: [...s.reports, report] }));
    track('reported', 'item', { qid: report.qid, reason: 'other' });
    if (auth.user && navigator.onLine) await sendReport(auth.user.id, report);
    setText('');
    onClose();
    toast(auth.user ? 'Thanks. Your note was sent.' : 'Thanks. Your note is saved on this device.');
  };
  return (
    <Sheet open={kind !== null} onClose={onClose} title={kind === 'feedback' ? 'Send feedback' : 'Report a problem'}>
      <div className="stack">
        <Field label={kind === 'feedback' ? 'What would make this better?' : 'What went wrong?'} htmlFor="note-text">
          <textarea id="note-text" className="input textarea" rows={5} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
        <Button size="lg" block disabled={text.trim().length < 3} onClick={send}>Send</Button>
        <Button variant="ghost" block onClick={onClose}>Not now</Button>
      </div>
    </Sheet>
  );
}

/* ---------- Privacy notice ---------- */
function Doc({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
  return (
    <div className="screen doc ov-page">
      <OverlayBar title={title} onBack={onBack} />
      <div className="doc-body">{children}</div>
    </div>
  );
}

export function Privacy() {
  const { close } = useApp();
  return (
    <Doc title="Privacy notice" onBack={close}>
      <p className="doc-lead">UPSC Bytes keeps your practice data on your device. You decide whether it is saved to an account or used to improve the app.</p>
      <h2>What stays on your device</h2>
      <p>Your answers, weak spots, saved questions, sessions and settings are stored in this browser or app. Without an account, they never leave your device.</p>
      <h2>If you sign in</h2>
      <p>Your progress is saved to your account so it follows you to other phones and browsers. We store your sign-in email and your progress. Only you can see your data. You can delete it at any time from Settings.</p>
      <h2>Usage data</h2>
      <p>If you switch on "Share anonymous usage data", we record which screens you open and how you answer, such as whether an answer was right and how long it took. We never collect question text, your notes, your contacts or your location. If the switch is off, nothing is sent.</p>
      <h2>Reports and feedback</h2>
      <p>If you report a problem or send feedback, the note you write is kept on your device and sent to us when you are signed in and online.</p>
      <h2>Your choices</h2>
      <p>You can export your data, turn analytics off, sign out, or delete your account and data from Settings. Deleting removes your data from this device and from our servers.</p>
      <h2>Age</h2>
      <p>UPSC Bytes is for people who are 18 or older.</p>
    </Doc>
  );
}

export function Terms() {
  const { close } = useApp();
  return (
    <Doc title="Terms of use" onBack={close}>
      <p className="doc-lead">UPSC Bytes helps you practise for the UPSC Civil Services Preliminary Examination. It is an independent app and is not connected to the Union Public Service Commission.</p>
      <h2>A guide, not a prediction</h2>
      <p>Your range and band are estimates from your own answers. Our questions may be easier or harder than the real paper. Use the numbers to decide what to do next, not to predict your result.</p>
      <h2>Questions and explanations</h2>
      <p>We write our own questions and explanations. We work to keep them correct and current, but mistakes happen. If you find one, use "Report a problem" and we will review it. Always check facts that change, such as laws, schemes and office-holders, against an official source.</p>
      <h2>Past questions</h2>
      <p>A question is marked as a past UPSC question only when it has been checked against the official paper and answer key.</p>
      <h2>Plans and payment</h2>
      <p>UPSC Bytes is free to try. Paid plans are not open yet, and no payment is taken in this version.</p>
      <h2>Your account</h2>
      <p>You are responsible for keeping your sign-in details safe. You can delete your account and data at any time from Settings.</p>
      <h2>Using the app</h2>
      <p>Please do not copy, resell or share our questions and explanations in bulk. We may change or stop parts of the app, and we will say so in the app when we do.</p>
    </Doc>
  );
}
