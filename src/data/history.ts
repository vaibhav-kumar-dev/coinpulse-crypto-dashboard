import type { PricePoint } from '../lib/types';

/** Small deterministic PRNG so demo charts look the same on every reload. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

function gaussian(rand: () => number): number {
  const u = Math.max(rand(), 1e-9);
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

interface HistoryInput {
  id: string;
  price: number;
  change24h: number;
  change7d: number;
  vol: number;
}

/** Price anchors (days ago -> price) that keep every range consistent with the 24h and 7d change. */
function anchors(input: HistoryInput): [number, number][] {
  const rand = mulberry32(hash(input.id + ':anchors'));
  const p0 = input.price;
  const p1 = p0 / (1 + input.change24h / 100);
  const p7 = p0 / (1 + input.change7d / 100);
  const swing = Math.min(input.vol, 1.2);
  const p30 = p7 * (1 + (rand() - 0.45) * 0.35 * swing);
  const p90 = p30 * (1 + (rand() - 0.5) * 0.6 * swing);
  const p365 = p90 * (1 + (rand() - 0.62) * 1.1 * swing);
  return [
    [365, Math.max(p365, p0 * 0.08)],
    [90, p90],
    [30, p30],
    [7, p7],
    [1, p1],
    [0, p0],
  ];
}

/**
 * Generates realistic price history for `days` (mirrors CoinGecko granularity:
 * 5-minute points for 1 day, hourly up to 90 days, daily beyond) using
 * Brownian bridges between consistent anchors.
 */
export function generateHistory(input: HistoryInput, days: number, now = Date.now()): PricePoint[] {
  const step = days <= 1 ? 5 * 60_000 : days <= 90 ? HOUR : DAY;
  const all = anchors(input);
  // Start anchor exactly `days` ago, log-interpolated between the surrounding anchors.
  const before = [...all].reverse().find(([d]) => d >= days) ?? all[0];
  const after = all.find(([d]) => d <= days) ?? all[all.length - 1];
  const f = before[0] === after[0] ? 0 : (before[0] - days) / (before[0] - after[0]);
  const startPrice = Math.exp(Math.log(before[1]) + (Math.log(after[1]) - Math.log(before[1])) * f);
  const points: [number, number][] = [[days, startPrice], ...all.filter(([d]) => d < days)];

  const rand = mulberry32(hash(`${input.id}:${days}`));
  const sigmaPerStep = Math.max(input.vol, 0.002) * Math.sqrt(step / (365 * DAY));
  const end = Math.floor(now / step) * step;
  const out: PricePoint[] = [];

  for (let s = 0; s < points.length - 1; s++) {
    const [d0, a] = points[s];
    const [d1, b] = points[s + 1];
    const t0 = end - d0 * DAY;
    const n = Math.max(1, Math.round(((d0 - d1) * DAY) / step));
    const walk = [0];
    for (let i = 1; i <= n; i++) walk.push(walk[i - 1] + gaussian(rand) * sigmaPerStep);
    const la = Math.log(a);
    const lb = Math.log(b);
    for (let i = s === 0 ? 0 : 1; i <= n; i++) {
      const t = i / n;
      const x = la + (lb - la) * t + (walk[i] - t * walk[n]);
      out.push([t0 + i * step, Math.exp(x)]);
    }
  }
  return out;
}
