/* Sign-in sheet (spec section 4). Google or an emailed one-time code. Merging with the saved copy happens in App.tsx. */
import { useEffect, useRef, useState, type FocusEvent } from 'react';
import { useApp } from '../app/context';
import { Button, Sheet } from '../components/ui';
import { sendEmailCode, signInWithGoogle, verifyEmailCode } from '../lib/cloud';
import { Field } from './forms';

/** Set before signing in so App.tsx can show the success toast and record the method once the account is synced. */
export const SIGNIN_FLAG = 'upscbytes_signin_pending';
const RESEND_AFTER_S = 30;

type Mode = 'choose' | 'email' | 'code';

function useOnline(): boolean {
  const [on, setOn] = useState(() => navigator.onLine);
  useEffect(() => {
    const a = () => setOn(true);
    const b = () => setOn(false);
    window.addEventListener('online', a);
    window.addEventListener('offline', b);
    return () => { window.removeEventListener('online', a); window.removeEventListener('offline', b); };
  }, []);
  return on;
}

function flag(method: string | null) {
  try {
    if (method === null) sessionStorage.removeItem(SIGNIN_FLAG); else sessionStorage.setItem(SIGNIN_FLAG, method);
  } catch { /* storage unavailable */ }
}

export function SignInSheet({ open, trigger, onClose }: { open: boolean; trigger: string; onClose: () => void }) {
  const ctx = useApp();
  const { track, update, cloudConfigured } = ctx;
  const online = useOnline();
  const [mode, setMode] = useState<Mode>('choose');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [wait, setWait] = useState(0);
  const done = useRef(false);

  useEffect(() => {
    if (!open) return;
    done.current = false;
    setMode('choose'); setEmail(''); setCode(''); setBusy(false); setError(''); setWait(0);
    track('presented', 'signin', { trigger });
  }, [open, trigger, track]);

  useEffect(() => {
    if (wait <= 0) return;
    const id = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(id);
  }, [wait]);

  if (!cloudConfigured) return null;

  function dismiss() {
    if (!done.current) {
      track('skipped', 'signin', { trigger });
      if (trigger === 'first_result') update((s) => ({ ...s, savePromptDismissed: true }));
    }
    onClose();
  }

  async function google() {
    setBusy(true); setError('');
    flag('google');
    const r = await signInWithGoogle();
    if (!r.ok) { flag(null); setError('We could not sign you in. Try again.'); setBusy(false); }
    // On success the browser leaves for Google and comes back signed in.
  }

  async function sendCode() {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setError('Enter a valid email address.'); return; }
    setBusy(true); setError('');
    const r = await sendEmailCode(email.trim());
    setBusy(false);
    if (!r.ok) { setError('We could not send the code. Try again.'); return; }
    setMode('code'); setCode(''); setWait(RESEND_AFTER_S);
  }

  async function verify() {
    setBusy(true); setError('');
    flag('email');
    const r = await verifyEmailCode(email.trim(), code);
    setBusy(false);
    if (!r.ok) { flag(null); setError('That code did not work. Check it, or ask for a new one.'); return; }
    done.current = true;
    onClose();
  }

  const lift = (e: FocusEvent<HTMLInputElement>) => {
    const el = e.currentTarget;
    window.setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300);
  };

  return (
    <Sheet open={open} onClose={dismiss} title="Save your progress">
      <div className="stack signin">
        <p className="muted">Sign in so your answers, weak spots and score follow you to any phone or browser. Only you can see your data.</p>
        {!online && <p className="notice" role="status">Sign-in needs a connection. Your progress is saved on this device for now.</p>}

        {mode === 'choose' && (
          <>
            <Button size="lg" block disabled={!online || busy} onClick={google}>Continue with Google</Button>
            <Button variant="secondary" block disabled={!online || busy} onClick={() => { setMode('email'); setError(''); }}>Use email instead</Button>
          </>
        )}

        {mode === 'email' && (
          <>
            <Field label="Email" htmlFor="si-email" hint="We will send a 6-digit code. No password.">
              <input id="si-email" className="input" type="email" inputMode="email" autoComplete="email" autoFocus value={email}
                onFocus={lift} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendCode()} />
            </Field>
            <Button size="lg" block disabled={!online || busy || !email.trim()} onClick={sendCode}>Send code</Button>
          </>
        )}

        {mode === 'code' && (
          <>
            <Field label="6-digit code" htmlFor="si-code" hint={`Sent to ${email.trim()}.`}>
              <input id="si-code" className="input input-code" inputMode="numeric" autoComplete="one-time-code" autoFocus maxLength={6} value={code}
                onFocus={lift} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} onKeyDown={(e) => e.key === 'Enter' && code.length === 6 && verify()} />
            </Field>
            <Button size="lg" block disabled={!online || busy || code.length < 6} onClick={verify}>Verify</Button>
            {wait > 0
              ? <p className="faint center">You can ask for a new code in {wait} seconds.</p>
              : <Button variant="secondary" block disabled={!online || busy} onClick={sendCode}>Send a new code</Button>}
          </>
        )}

        {error && <p className="field-error" role="alert">{error}</p>}
        <Button variant="ghost" block onClick={dismiss}>Not now</Button>
      </div>
    </Sheet>
  );
}
