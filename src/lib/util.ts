/** Small pure helpers shared by the logic files. */

export const DAY = 24 * 60 * 60 * 1000;
export const BAND_COMPETITIVE = 0.65;
export const BAND_WITHIN_REACH = 0.5;

/** Deterministic pseudo-random in [0,1) so sessions are testable. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

/** Fisher-Yates shuffle returning a new array. */
export function shuffle<T>(list: T[], rand: () => number = Math.random): T[] {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Splits n seats across keys in proportion to their weights (largest-remainder method),
 * never giving a key more than its cap. Seats a capped key cannot take are shared by the others.
 * Returns fewer than n seats in total only if the caps do not allow n.
 */
export function allocate(weights: Record<string, number>, caps: Record<string, number>, n: number): Record<string, number> {
  const out: Record<string, number> = {};
  const keys = Object.keys(weights);
  for (const k of keys) out[k] = 0;
  let left = n;
  for (let guard = 0; guard < 20 && left > 0; guard++) {
    const open = keys.filter((k) => out[k] < (caps[k] ?? 0));
    if (open.length === 0) break;
    let total = open.reduce((s, k) => s + Math.max(0, weights[k]), 0);
    const w = (k: string) => (total > 0 ? Math.max(0, weights[k]) / total : 1 / open.length);
    if (total <= 0) total = 1;
    const quotas = open.map((k) => ({ k, q: left * w(k) }));
    let given = 0;
    for (const { k, q } of quotas) {
      const give = Math.min(Math.floor(q), (caps[k] ?? 0) - out[k]);
      out[k] += give;
      given += give;
    }
    let rest = left - given;
    const byRemainder = quotas.slice().sort((a, b) => b.q - Math.floor(b.q) - (a.q - Math.floor(a.q)) || weights[b.k] - weights[a.k]);
    for (const { k } of byRemainder) {
      if (rest <= 0) break;
      if (out[k] < (caps[k] ?? 0)) {
        out[k] += 1;
        rest--;
        given++;
      }
    }
    if (given === 0) break;
    left = n - keys.reduce((s, k) => s + out[k], 0);
  }
  return out;
}
