/* Small form pieces shared by the first-run, sign-in, settings and plans screens. */
import type { ReactNode } from 'react';
import { Icon, IconButton, TopBar } from '../components/ui';

/** A group of single-choice chips, 48 px tall, with a visible tick on the chosen one. */
export function Chips<T extends string>({ value, options, onChange, label, columns = 2 }: {
  value: T | '';
  options: { value: T; label: string; disabled?: boolean; hint?: string }[];
  onChange: (v: T) => void;
  label: string;
  columns?: 1 | 2 | 3;
}) {
  return (
    <div className={`chips chips-${columns}`} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} disabled={o.disabled}
          className={`chip ${value === o.value ? 'on' : ''}`} onClick={() => onChange(o.value)}>
          {value === o.value && <Icon name="check" size={16} />}
          <span>{o.label}</span>
          {o.hint && <small>{o.hint}</small>}
        </button>
      ))}
    </div>
  );
}

/** An on/off switch row with a label, optional description and an accessible name. */
export function SwitchRow({ label, text, checked, onChange, disabled }: { label: string; text?: ReactNode; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <div className="switch-row">
      <span className="switch-copy">
        <span className="switch-label">{label}</span>
        {text && <span className="switch-text">{text}</span>}
      </span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} className="switch" onClick={() => onChange(!checked)} />
    </div>
  );
}

/** A 48 px checkbox row. */
export function CheckRow({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} className={`checkrow ${checked ? 'on' : ''}`} onClick={() => onChange(!checked)}>
      <span className="checkbox">{checked && <Icon name="check" size={16} />}</span>
      <span>{children}</span>
    </button>
  );
}

/** Top bar for full-screen overlays: back button on the left, title in the middle. */
export function OverlayBar({ title, onBack, icon = 'back', label = 'Back' }: { title: string; onBack: () => void; icon?: string; label?: string }) {
  return <TopBar left={<IconButton icon={icon} label={label} onClick={onBack} />} title={title} />;
}

export function Field({ label, htmlFor, hint, children }: { label: string; htmlFor?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && <span className="faint">{hint}</span>}
    </div>
  );
}
