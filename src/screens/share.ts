/* A share image of progress, drawn on a canvas (1080 by 1350) with the design tokens. Shows a range, never a bare number. */

export interface ShareData {
  bandLabel: string; // for example "Within reach"
  low: number; // proportions, 0 to 1
  high: number;
  estimate: number;
  answers: number;
  daysStudied: number;
  daysToExam: number;
  subjects: { name: string; low: number; high: number }[]; // up to 4 ready subjects
}

const W = 1080;
const H = 1350;

function token(name: string, fallback: string): string {
  try {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  } catch {
    return fallback;
  }
}

function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function bar(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, low: number, high: number, est: number | null, col: Record<string, string>) {
  const min = 0.25, max = 1;
  const px = (v: number) => x + ((Math.max(min, Math.min(max, v)) - min) / (max - min)) * w;
  c.fillStyle = col.sunk;
  roundRect(c, x, y, w, h, h / 2); c.fill();
  c.fillStyle = col.reach; c.fillRect(px(0.5), y, px(0.65) - px(0.5), h);
  c.fillStyle = col.comp; c.fillRect(px(0.65), y, x + w - px(0.65), h);
  c.fillStyle = col.lineStrong;
  for (const m of [0.5, 0.65]) c.fillRect(px(m) - 1.5, y - 8, 3, h + 16);
  c.fillStyle = col.info;
  roundRect(c, px(low), y + h * 0.15, Math.max(8, px(high) - px(low)), h * 0.7, (h * 0.7) / 2); c.fill();
  if (est !== null) {
    c.fillStyle = col.surface; c.beginPath(); c.arc(px(est), y + h / 2, h * 0.9, 0, Math.PI * 2); c.fill();
    c.fillStyle = col.ink; c.beginPath(); c.arc(px(est), y + h / 2, h * 0.62, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = col.ink3; c.font = `500 26px ${col.ui}`; c.textAlign = 'center';
  c.fillText('50%', px(0.5), y + h + 40);
  c.fillText('65%', px(0.65), y + h + 40);
  c.textAlign = 'left';
}

const pct = (x: number) => Math.round(x * 100);

export async function drawShareImage(d: ShareData): Promise<Blob> {
  try {
    await Promise.all([document.fonts.load('600 80px Fraunces'), document.fonts.load('600 30px Figtree')]);
  } catch { /* fonts not available: fall back to system fonts */ }
  const col = {
    paper: token('--paper', '#faf8f4'), surface: token('--surface', '#ffffff'), sunk: token('--sunk', '#f2efe8'),
    ink: token('--ink', '#141824'), ink2: token('--ink-2', '#474e5e'), ink3: token('--ink-3', '#6a7080'),
    line: token('--line', '#e5e0d6'), lineStrong: token('--line-strong', '#d3ccbf'),
    marigold: token('--marigold', '#f2a900'), info: token('--info', '#2d5bd0'), onInk: token('--on-ink', '#faf8f4'),
    reach: 'rgba(242,169,0,0.16)', comp: 'rgba(18,128,92,0.16)',
    display: `${token('--font-display', "'Fraunces'")}`.replace(/^$/, 'serif'), ui: `${token('--font-ui', "'Figtree'")}`
  };
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d')!;

  c.fillStyle = col.paper; c.fillRect(0, 0, W, H);
  const pad = 80;

  // Brand mark: 3 by 3 grid of bytes and the wordmark.
  const g = 22;
  const order = [6, 7, 8, 3, 4, 5, 0, 1, 2];
  for (let i = 0; i < 9; i++) {
    const on = order.indexOf(i) < 6;
    c.fillStyle = on ? (order.indexOf(i) === 5 ? col.marigold : col.ink) : col.lineStrong;
    roundRect(c, pad + (i % 3) * g, pad + Math.floor(i / 3) * g, g - 3, g - 3, 5); c.fill();
  }
  c.fillStyle = col.ink; c.font = `600 40px ${col.display}`; c.textBaseline = 'alphabetic';
  c.fillText('UPSC Bytes', pad + 92, pad + 48);

  // Headline.
  c.fillStyle = col.ink3; c.font = `600 28px ${col.ui}`;
  c.fillText('WHERE I STAND FOR PRELIMS', pad, 280);
  c.fillStyle = col.ink; c.font = `600 96px ${col.display}`;
  c.fillText(d.bandLabel, pad, 390);
  c.font = `600 64px ${col.display}`; c.fillStyle = col.ink2;
  c.fillText(`${pct(d.low)} to ${pct(d.high)}%`, pad, 470);

  bar(c, pad, 540, W - pad * 2, 36, d.low, d.high, d.estimate, col);

  c.fillStyle = col.ink2; c.font = `500 30px ${col.ui}`;
  c.fillText(`An 80% range, based on ${d.answers} answers.`, pad, 680);

  // Subjects.
  let y = 770;
  for (const s of d.subjects.slice(0, 4)) {
    c.fillStyle = col.ink; c.font = `700 32px ${col.ui}`;
    c.fillText(s.name, pad, y);
    c.textAlign = 'right'; c.fillStyle = col.ink2; c.font = `600 32px ${col.ui}`;
    c.fillText(`${pct(s.low)} to ${pct(s.high)}%`, W - pad, y);
    c.textAlign = 'left';
    bar(c, pad, y + 24, W - pad * 2, 16, s.low, s.high, null, col);
    y += 120;
  }

  // Footer.
  c.fillStyle = col.surface; c.strokeStyle = col.line; c.lineWidth = 2;
  roundRect(c, pad, H - 250, W - pad * 2, 130, 24); c.fill(); c.stroke();
  c.fillStyle = col.ink; c.font = `600 40px ${col.display}`;
  c.fillText(`${d.daysStudied} days studied this week`, pad + 36, H - 175);
  c.fillStyle = col.ink2; c.font = `500 30px ${col.ui}`;
  c.fillText(`${d.daysToExam} days to Prelims, 23 May 2027`, pad + 36, H - 130);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not draw image'))), 'image/png'));
}

/** Shares the image through the phone's share sheet where possible, otherwise saves a PNG. */
export async function shareProgress(d: ShareData): Promise<'shared' | 'saved'> {
  const blob = await drawShareImage(d);
  const file = new File([blob], 'upsc-bytes-progress.png', { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (x: unknown) => boolean };
  if (nav.canShare?.({ files: [file] }) && navigator.share) {
    try {
      await navigator.share({ files: [file], title: 'My UPSC Bytes progress' });
      return 'shared';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'shared';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'upsc-bytes-progress.png';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'saved';
}
