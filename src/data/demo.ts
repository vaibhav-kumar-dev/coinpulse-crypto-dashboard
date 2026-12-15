import type { Coin, Holding, PriceAlert } from '../lib/types';
import { COIN_SEEDS, seedFor } from './coins';
import { generateHistory } from './history';

/** Builds a full, realistic markets snapshot from bundled seeds (used whenever the API is unavailable). */
export function buildDemoMarkets(now = Date.now()): Coin[] {
  const coins = COIN_SEEDS.map((s): Coin => {
    const input = { id: s.id, price: s.price, change24h: s.change24h, change7d: s.change7d, vol: s.vol };
    const week = generateHistory(input, 7, now).map(([, p]) => p);
    const day = generateHistory(input, 1, now).map(([, p]) => p);
    const marketCap = s.price * s.supply;
    return {
      id: s.id,
      symbol: s.symbol,
      name: s.name,
      current_price: s.price,
      market_cap: marketCap,
      market_cap_rank: 0,
      total_volume: marketCap * s.volumeRatio,
      high_24h: Math.max(...day),
      low_24h: Math.min(...day),
      price_change_percentage_24h: s.change24h,
      price_change_percentage_7d_in_currency: s.change7d,
      circulating_supply: s.supply,
      max_supply: s.maxSupply,
      ath: s.ath,
      ath_change_percentage: ((s.price - s.ath) / s.ath) * 100,
      sparkline_in_7d: { price: week },
    };
  });
  [...coins].sort((a, b) => b.market_cap - a.market_cap).forEach((c, i) => (c.market_cap_rank = i + 1));
  return coins.sort((a, b) => a.market_cap_rank - b.market_cap_rank);
}

export function volatilityFor(id: string): number {
  return seedFor(id)?.vol ?? 0.8;
}

const DAY = 86_400_000;

export function demoHoldings(now = Date.now()): Holding[] {
  const rows: [string, number, number, number][] = [
    ['bitcoin', 0.42, 61_250, 410],
    ['ethereum', 5.8, 2_480, 320],
    ['solana', 62, 138.4, 250],
    ['chainlink', 410, 14.62, 190],
    ['cardano', 9_500, 0.612, 160],
    ['dogecoin', 24_000, 0.192, 120],
    ['avalanche-2', 85, 48.3, 90],
    ['polkadot', 600, 9.4, 60],
  ];
  return rows.map(([coinId, quantity, buyPrice, daysAgo], i) => ({
    id: `demo-${i}`,
    coinId,
    quantity,
    buyPrice,
    addedAt: now - daysAgo * DAY,
  }));
}

export function demoWatchlist(): string[] {
  return ['bitcoin', 'ethereum', 'solana', 'chainlink', 'uniswap'];
}

export function demoAlerts(now = Date.now()): PriceAlert[] {
  return [
    { id: 'alert-1', coinId: 'bitcoin', condition: 'above', target: 100_000, createdAt: now - 5 * DAY, triggeredAt: null, triggerPrice: null },
    { id: 'alert-2', coinId: 'ethereum', condition: 'below', target: 3_000, createdAt: now - 3 * DAY, triggeredAt: null, triggerPrice: null },
    { id: 'alert-3', coinId: 'solana', condition: 'above', target: 200, createdAt: now - 9 * DAY, triggeredAt: now - 2 * DAY, triggerPrice: 201.37 },
    { id: 'alert-4', coinId: 'avalanche-2', condition: 'below', target: 36, createdAt: now - DAY, triggeredAt: null, triggerPrice: null },
  ];
}
