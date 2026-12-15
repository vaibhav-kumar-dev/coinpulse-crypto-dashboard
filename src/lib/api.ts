import type { Coin, DataSource, PricePoint } from './types';
import { COIN_IDS } from '../data/coins';
import { buildDemoMarkets, volatilityFor } from '../data/demo';
import { generateHistory } from '../data/history';
import { load, save } from './storage';

const API = 'https://api.coingecko.com/api/v3';
export const REFRESH_MS = 60_000;
const STALE_OK_MS = 30 * 60_000;
const BACKOFF_MS = 2 * 60_000;
const CHART_TTL: Record<number, number> = { 1: 5 * 60_000, 7: 15 * 60_000, 30: 60 * 60_000, 90: 3 * 60 * 60_000, 365: 6 * 60 * 60_000 };
const MAX_CHART_POINTS = 400;

interface Cached<T> {
  ts: number;
  data: T;
}

export interface MarketsResult {
  coins: Coin[];
  source: DataSource;
  updatedAt: number;
}

export interface ChartResult {
  points: PricePoint[];
  source: DataSource;
}

function inBackoff(): boolean {
  return load<number>('api-backoff', 0) > Date.now();
}

async function getJson(url: string, timeoutMs = 8000): Promise<unknown> {
  if (inBackoff()) throw new Error('rate-limited');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { accept: 'application/json' } });
    if (res.status === 429) {
      save('api-backoff', Date.now() + BACKOFF_MS);
      throw new Error('rate-limited');
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

type RawCoin = Partial<Coin> & { id: string };

function num(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

function normalize(raw: RawCoin): Coin {
  const price = num(raw.current_price);
  return {
    id: raw.id,
    symbol: String(raw.symbol ?? '').toLowerCase(),
    name: String(raw.name ?? raw.id),
    image: typeof raw.image === 'string' ? raw.image : undefined,
    current_price: price,
    market_cap: num(raw.market_cap),
    market_cap_rank: num(raw.market_cap_rank, 999),
    total_volume: num(raw.total_volume),
    high_24h: num(raw.high_24h, price),
    low_24h: num(raw.low_24h, price),
    price_change_percentage_24h: num(raw.price_change_percentage_24h),
    price_change_percentage_7d_in_currency: num(raw.price_change_percentage_7d_in_currency),
    circulating_supply: num(raw.circulating_supply),
    max_supply: typeof raw.max_supply === 'number' ? raw.max_supply : null,
    ath: num(raw.ath, price),
    ath_change_percentage: num(raw.ath_change_percentage),
    sparkline_in_7d: { price: (raw.sparkline_in_7d?.price ?? []).filter((p) => Number.isFinite(p)) },
  };
}

/** Markets snapshot: fresh cache (< 60s) → live API → recent cache → bundled demo data. */
export async function fetchMarkets(): Promise<MarketsResult> {
  const now = Date.now();
  const cached = load<Cached<Coin[]> | null>('cache:markets', null);
  if (cached && now - cached.ts < REFRESH_MS) return { coins: cached.data, source: 'live', updatedAt: cached.ts };
  try {
    const url = `${API}/coins/markets?vs_currency=usd&ids=${COIN_IDS.join(',')}&sparkline=true&price_change_percentage=24h,7d`;
    const json = await getJson(url);
    if (!Array.isArray(json) || json.length < 5) throw new Error('unexpected payload');
    const coins = (json as RawCoin[]).map(normalize).sort((a, b) => a.market_cap_rank - b.market_cap_rank);
    save('cache:markets', { ts: now, data: coins } satisfies Cached<Coin[]>);
    return { coins, source: 'live', updatedAt: now };
  } catch {
    if (cached && now - cached.ts < STALE_OK_MS) return { coins: cached.data, source: 'cached', updatedAt: cached.ts };
    return { coins: buildDemoMarkets(now), source: 'demo', updatedAt: now };
  }
}

function downsample(points: PricePoint[], max = MAX_CHART_POINTS): PricePoint[] {
  if (points.length <= max) return points;
  const stride = (points.length - 1) / (max - 1);
  const out: PricePoint[] = [];
  for (let i = 0; i < max; i++) out.push(points[Math.round(i * stride)]);
  return out;
}

/** Price history for one coin: cache (per range TTL) → live API → generated demo history. */
export async function fetchChart(coin: Coin, days: number, allowLive: boolean): Promise<ChartResult> {
  const key = `cache:chart:${coin.id}:${days}`;
  const now = Date.now();
  const cached = load<Cached<PricePoint[]> | null>(key, null);
  if (cached && now - cached.ts < (CHART_TTL[days] ?? 60 * 60_000)) return { points: cached.data, source: 'live' };
  if (allowLive) {
    try {
      const json = (await getJson(`${API}/coins/${coin.id}/market_chart?vs_currency=usd&days=${days}`)) as { prices?: unknown };
      const prices = Array.isArray(json.prices) ? (json.prices as PricePoint[]) : [];
      const clean = prices.filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
      if (clean.length < 10) throw new Error('empty chart');
      const points = downsample(clean);
      save(key, { ts: now, data: points } satisfies Cached<PricePoint[]>);
      return { points, source: 'live' };
    } catch {
      if (cached) return { points: cached.data, source: 'cached' };
    }
  }
  const input = {
    id: coin.id,
    price: coin.current_price,
    change24h: coin.price_change_percentage_24h,
    change7d: coin.price_change_percentage_7d_in_currency,
    vol: volatilityFor(coin.id),
  };
  return { points: downsample(generateHistory(input, days, now)), source: 'demo' };
}
