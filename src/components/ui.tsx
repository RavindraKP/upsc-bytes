/* Core UI components for UPSC Bytes. See docs/design/design-system.md.
   Screens should compose these rather than inventing new visual styles. */
import { useEffect, useRef, useState, type ReactNode, type ButtonHTMLAttributes } from 'react';

/* ---------- Icons: in-house 24px line icons, 1.75 stroke ---------- */
const PATHS: Record<string, string> = {
  today: 'M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z',
  test: 'M9 4h6M12 4v3M12 21a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM12 10.5V14l2.5 1.5',
  revise: 'M4.5 12a7.5 7.5 0 0 1 13-5.1M19.5 12a7.5 7.5 0 0 1-13 5.1M17.5 3.5v3.6h-3.6M6.5 20.5v-3.6h3.6',
  progress: 'M4 20h16M6.5 16l4-5 3 3 5-7M15 7h3.5v3.5',
  learn: 'M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2zM9 4.5v13M15 6.5v13',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 13.5l1.6 1.2-2 3.4-1.9-.7a7 7 0 0 1-2 1.2l-.3 2h-4l-.3-2a7 7 0 0 1-2-1.2l-1.9.7-2-3.4 1.6-1.2a7 7 0 0 1 0-3l-1.6-1.2 2-3.4 1.9.7a7 7 0 0 1 2-1.2l.3-2h4l.3 2a7 7 0 0 1 2 1.2l1.9-.7 2 3.4-1.6 1.2a7 7 0 0 1 0 3z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0',
  close: 'M6 6l12 12M18 6 6 18',
  back: 'M15 5l-7 7 7 7',
  chevron: 'M9 5l7 7-7 7',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  cross: 'M7 7l10 10M17 7 7 17',
  bookmark: 'M6.5 4h11v16l-5.5-4-5.5 4z',
  flag: 'M5.5 21V4.5M5.5 4.5h11l-2 4 2 4h-11',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2',
  flame: 'M12 21c3.6 0 6-2.4 6-5.8 0-3.7-3.2-5.9-4.2-9.7-2.3 1.5-3.4 3.6-3.3 6.2-1.1-.6-1.8-1.7-2-3C7 10.2 6 12.5 6 15.2 6 18.6 8.4 21 12 21z',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.5M12 7.6v.4',
  share: 'M12 15V4M7.5 8.5 12 4l4.5 4.5M5 13v6h14v-6',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6',
  plus: 'M12 5v14M5 12h14',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  map: 'M6 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7.5 6.5l9 3.5M16.5 12.5l-7 5.5',
  bolt: 'M13 3 5 13.5h6L10 21l8-10.5h-6z',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9.5h-13z',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  strike: 'M5 12h14M8 7.5c.8-1.5 2.3-2.3 4.2-2.3 2.2 0 3.8 1.1 3.8 2.8M16 16.3c-.7 1.6-2.3 2.5-4.4 2.5-2.3 0-4-1.1-4.2-3'
};

export function Icon({ name, size = 22, className }: { name: keyof typeof PATHS | string; size?: number; className?: string }) {
  return (
    <svg className={'icon ' + (className ?? '')} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name] ?? ''} />
    </svg>
  );
}

/* ---------- Brand mark: a 3x3 grid of bytes, filling as readiness grows ---------- */
export function BrandMark({ size = 28, filled = 6 }: { size?: number; filled?: number }) {
  const cells = Array.from({ length: 9 }, (_, i) => i);
  const g = size / 3;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="brandmark">
      {cells.map((i) => {
        const x = (i % 3) * g, y = Math.floor(i / 3) * g;
        // fill from bottom-left upward, like a rising level
        const order = [6, 7, 8, 3, 4, 5, 0, 1, 2].indexOf(i);
        const on = order < filled;
        return <rect key={i} x={x + 1} y={y + 1} width={g - 2} height={g - 2} rx={g * 0.22}
          fill={on ? (order === filled - 1 ? 'var(--marigold)' : 'var(--ink)') : 'var(--line-strong)'} />;
      })}
    </svg>
  );
}

export function Wordmark({ size = 26 }: { size?: number }) {
  return (
    <span className="wordmark" style={{ fontSize: size * 0.72 }}>
      <BrandMark size={size} /> <span>UPSC <b>Bytes</b></span>
    </span>
  );
}

/* ---------- Buttons ---------- */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'marigold';
  size?: 'md' | 'lg' | 'sm';
  block?: boolean;
  icon?: string;
};
export function Button({ variant = 'primary', size = 'md', block, icon, className, children, ...rest }: BtnProps) {
  return (
    <button {...rest} className={`btn btn-${variant} btn-${size} ${block ? 'btn-block' : ''} ${className ?? ''}`}>
      {icon && <Icon name={icon} size={size === 'sm' ? 18 : 20} />}
      <span>{children}</span>
    </button>
  );
}

export function IconButton({ icon, label, onClick, className }: { icon: string; label: string; onClick?: () => void; className?: string }) {
  return (
    <button className={'iconbtn ' + (className ?? '')} aria-label={label} title={label} onClick={onClick}>
      <Icon name={icon} />
    </button>
  );
}

/* ---------- Layout ---------- */
export function Card({ children, className, onClick, tone }: { children: ReactNode; className?: string; onClick?: () => void; tone?: 'marigold' | 'good' | 'bad' | 'info' | 'ink' }) {
  const cls = `card ${tone ? 'card-' + tone : ''} ${onClick ? 'card-tap' : ''} ${className ?? ''}`;
  return onClick ? <button className={cls} onClick={onClick}>{children}</button> : <div className={cls}>{children}</div>;
}

export function Section({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="sect">
      {(title || action) && <div className="sect-head">{title && <h2>{title}</h2>}{action}</div>}
      {children}
    </section>
  );
}

export function Row({ title, sub, value, icon, onClick, tone }: { title: ReactNode; sub?: ReactNode; value?: ReactNode; icon?: string; onClick?: () => void; tone?: 'good' | 'bad' | 'marigold' | 'info' }) {
  const inner = (
    <>
      {icon && <span className={`row-icon ${tone ? 'tone-' + tone : ''}`}><Icon name={icon} size={20} /></span>}
      <span className="row-main"><span className="row-title">{title}</span>{sub && <span className="row-sub">{sub}</span>}</span>
      {value !== undefined && <span className="row-value">{value}</span>}
      {onClick && <Icon name="chevron" size={18} className="row-chev" />}
    </>
  );
  return onClick ? <button className="row row-tap" onClick={onClick}>{inner}</button> : <div className="row">{inner}</div>;
}

export function ActionTile({ icon, title, sub, badge, onClick, tone }: { icon: string; title: string; sub: string; badge?: string | number; onClick: () => void; tone?: 'good' | 'bad' | 'marigold' | 'info' }) {
  return (
    <button className="tile" onClick={onClick}>
      <span className={`tile-icon ${tone ? 'tone-' + tone : ''}`}><Icon name={icon} /></span>
      <span className="tile-title">{title}</span>
      <span className="tile-sub">{sub}</span>
      {badge !== undefined && badge !== 0 && <span className="tile-badge">{badge}</span>}
    </button>
  );
}

/* ---------- Data display ---------- */
/** Animated number: counts toward the target value when it changes. */
export function useCountUp(target: number, ms = 600): number {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      setV(a + (target - a) * e);
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = target;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

export function Stat({ value, label, suffix, tone }: { value: number | string; label: string; suffix?: string; tone?: 'good' | 'bad' | 'marigold' | 'info' }) {
  return (
    <div className={`stat ${tone ? 'tone-' + tone : ''}`}>
      <span className="stat-value">{value}{suffix && <small>{suffix}</small>}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

/** The readiness visual: track 25 to 100%, markers at 50 and 65, a range band and an estimate dot.
 *  Values are proportions (0 to 1). If estimate is null, shows an empty track with the markers. */
export function RangeBar({ estimate, low, high, compact, label }: { estimate: number | null; low?: number | null; high?: number | null; compact?: boolean; label?: string }) {
  const min = 0.25, max = 1;
  const pos = (x: number) => `${(Math.max(min, Math.min(max, x)) - min) / (max - min) * 100}%`;
  const animated = useCountUp(estimate ?? min);
  return (
    <div className={`rangebar ${compact ? 'rangebar-compact' : ''}`} role="img"
      aria-label={label ?? (estimate === null ? 'Not enough answers yet' : `Estimate ${Math.round(estimate * 100)}%, likely between ${Math.round((low ?? estimate) * 100)}% and ${Math.round((high ?? estimate) * 100)}%`)}>
      <div className="rb-track">
        <span className="rb-zone rb-zone-reach" style={{ left: pos(0.5), width: `calc(${pos(0.65)} - ${pos(0.5)})` }} />
        <span className="rb-zone rb-zone-comp" style={{ left: pos(0.65), right: 0 }} />
        <span className="rb-mark" style={{ left: pos(0.5) }} />
        <span className="rb-mark" style={{ left: pos(0.65) }} />
        {estimate !== null && low != null && high != null && (
          <span className="rb-range" style={{ left: pos(low), width: `calc(${pos(high)} - ${pos(low)})` }} />
        )}
        {estimate !== null && <span className="rb-dot" style={{ left: pos(animated) }} />}
      </div>
      {!compact && (
        <div className="rb-scale">
          <span style={{ left: pos(0.5) }}>50%</span>
          <span style={{ left: pos(0.65) }}>65%</span>
        </div>
      )}
    </div>
  );
}

export function Meter({ value, tone = 'ink', label }: { value: number; tone?: 'ink' | 'good' | 'bad' | 'marigold' | 'info'; label?: string }) {
  return (
    <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} aria-label={label}>
      <span className={`meter-fill fill-${tone}`} style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </div>
  );
}

export function Ring({ value, size = 44, stroke = 5, tone = 'marigold', children }: { value: number; size?: number; stroke?: number; tone?: 'marigold' | 'good' | 'ink' | 'info'; children?: ReactNode }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <span className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--sunk)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`var(--${tone})`} strokeWidth={stroke}
          strokeDasharray={c} strokeDashoffset={c * (1 - v)} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 600ms var(--ease)' }} />
      </svg>
      {children && <span className="ring-label">{children}</span>}
    </span>
  );
}

export function Pill({ children, tone }: { children: ReactNode; tone?: 'good' | 'bad' | 'marigold' | 'info' }) {
  return <span className={`pill ${tone ? 'pill-' + tone : ''}`}>{children}</span>;
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} role="radio" aria-checked={value === o.value} className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" />
        {title && <div className="sheet-head"><h2>{title}</h2><IconButton icon="close" label="Close" onClick={onClose} /></div>}
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}

export function Empty({ icon = 'spark', title, text, action }: { icon?: string; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <span className="empty-icon"><Icon name={icon} size={26} /></span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function Toast({ text }: { text: string | null }) {
  return <div className={`toast ${text ? 'show' : ''}`} role="status" aria-live="polite">{text}</div>;
}

/** Light haptic tick on Android browsers that support it. */
export function haptic(ms = 10) {
  try { navigator.vibrate?.(ms); } catch { /* not supported */ }
}

/* ---------- App chrome ---------- */
export type Tab = 'today' | 'test' | 'revise' | 'progress' | 'learn';
export const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'today', label: 'Today', icon: 'today' },
  { id: 'test', label: 'Test', icon: 'test' },
  { id: 'revise', label: 'Revise', icon: 'revise' },
  { id: 'progress', label: 'Progress', icon: 'progress' },
  { id: 'learn', label: 'Learn', icon: 'learn' }
];

export function TabBar({ tab, onTab, badges }: { tab: Tab; onTab: (t: Tab) => void; badges?: Partial<Record<Tab, number>> }) {
  return (
    <nav className="tabbar" aria-label="Main">
      <div className="tabbar-brand"><Wordmark /></div>
      {TABS.map((t) => (
        <button key={t.id} className={`tab ${tab === t.id ? 'on' : ''}`} aria-current={tab === t.id ? 'page' : undefined}
          onClick={() => { haptic(); onTab(t.id); }}>
          <span className="tab-icon"><Icon name={t.icon} />{badges?.[t.id] ? <span className="tab-badge">{badges[t.id]}</span> : null}</span>
          <span className="tab-label">{t.label}</span>
        </button>
      ))}
    </nav>
  );
}

export function TopBar({ title, left, right }: { title?: ReactNode; left?: ReactNode; right?: ReactNode }) {
  return (
    <header className="topbar">
      <div className="topbar-side">{left}</div>
      <div className="topbar-title">{title}</div>
      <div className="topbar-side topbar-right">{right}</div>
    </header>
  );
}
