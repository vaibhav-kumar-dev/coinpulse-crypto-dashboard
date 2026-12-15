import type { Coin, Holding } from './types';

export interface Position {
  holding: Holding;
  coin: Coin;
  value: number;
  cost: number;
  pnl: number;
  pnlPct: number;
  change24h: number;
  allocation: number;
}

export interface Summary {
  value: number;
  cost: number;
  pnl: number;
  pnlPct: number;
  change24h: number;
  change24hPct: number;
}

export function buildPositions(holdings: Holding[], byId: Map<string, Coin>): Position[] {
  const rows = holdings.flatMap((h) => {
    const coin = byId.get(h.coinId);
    if (!coin) return [];
    const value = h.quantity * coin.current_price;
    const cost = h.quantity * h.buyPrice;
    const ch = coin.price_change_percentage_24h;
    const change24h = value - value / (1 + ch / 100);
    return [{ holding: h, coin, value, cost, pnl: value - cost, pnlPct: cost ? ((value - cost) / cost) * 100 : 0, change24h, allocation: 0 }];
  });
  const total = rows.reduce((s, r) => s + r.value, 0);
  for (const r of rows) r.allocation = total ? (r.value / total) * 100 : 0;
  return rows.sort((a, b) => b.value - a.value);
}

export function summarize(positions: Position[]): Summary {
  const value = positions.reduce((s, p) => s + p.value, 0);
  const cost = positions.reduce((s, p) => s + p.cost, 0);
  const change24h = positions.reduce((s, p) => s + p.change24h, 0);
  const prev = value - change24h;
  return {
    value,
    cost,
    pnl: value - cost,
    pnlPct: cost ? ((value - cost) / cost) * 100 : 0,
    change24h,
    change24hPct: prev ? (change24h / prev) * 100 : 0,
  };
}

/** Portfolio value over the last 7 days, built from each coin's hourly sparkline. */
export function portfolioHistory(positions: Position[]): number[] {
  const series = positions.map((p) => p.coin.sparkline_in_7d.price).filter((s) => s.length > 1);
  if (!series.length) return [];
  const len = Math.min(...series.map((s) => s.length));
  const out = new Array<number>(len).fill(0);
  for (const p of positions) {
    const s = p.coin.sparkline_in_7d.price;
    if (s.length < 2) continue;
    const offset = s.length - len;
    for (let i = 0; i < len; i++) out[i] += s[offset + i] * p.holding.quantity;
  }
  return out;
}
