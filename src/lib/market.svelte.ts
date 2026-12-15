import type { Coin, DataSource } from './types';
import { fetchMarkets, REFRESH_MS } from './api';
import { volatilityFor } from '../data/demo';

type Listener = (coins: Coin[]) => void;

const DEMO_TICK_MS = 4_000;

class MarketStore {
  coins = $state<Coin[]>([]);
  source = $state<DataSource>('demo');
  updatedAt = $state(0);
  loading = $state(true);
  refreshing = $state(false);
  byId = $derived(new Map(this.coins.map((c) => [c.id, c])));

  #listeners: Listener[] = [];
  #started = false;

  onUpdate(fn: Listener): void {
    this.#listeners.push(fn);
  }

  #emit(): void {
    for (const fn of this.#listeners) fn(this.coins);
  }

  async start(): Promise<void> {
    if (this.#started) return;
    this.#started = true;
    await this.refresh();
    this.loading = false;
    setInterval(() => {
      if (document.visibilityState === 'visible') void this.refresh();
    }, REFRESH_MS);
    setInterval(() => {
      if (this.source === 'demo' && document.visibilityState === 'visible') this.#simulateTick();
    }, DEMO_TICK_MS);
  }

  async refresh(): Promise<void> {
    this.refreshing = true;
    const res = await fetchMarkets();
    // Keep the simulated demo prices running instead of snapping back to the seed values.
    const keepDemo = res.source === 'demo' && this.source === 'demo' && this.coins.length > 0;
    if (!keepDemo) {
      this.coins = res.coins;
      this.updatedAt = res.updatedAt;
    }
    this.source = res.source;
    this.refreshing = false;
    this.#emit();
  }

  /** Demo mode: nudge a few prices so the dashboard feels live (clearly labelled "Demo data"). */
  #simulateTick(): void {
    const picks = new Set<number>();
    const count = 3 + Math.floor(Math.random() * 3);
    while (picks.size < Math.min(count, this.coins.length)) picks.add(Math.floor(Math.random() * this.coins.length));
    for (const i of picks) {
      const c = this.coins[i];
      const vol = volatilityFor(c.id);
      const move = (Math.random() - 0.48) * vol * 0.006;
      const prevClose = c.current_price / (1 + c.price_change_percentage_24h / 100);
      const weekStart = c.current_price / (1 + c.price_change_percentage_7d_in_currency / 100);
      const price = c.current_price * (1 + move);
      c.current_price = price;
      c.price_change_percentage_24h = (price / prevClose - 1) * 100;
      c.price_change_percentage_7d_in_currency = (price / weekStart - 1) * 100;
      c.high_24h = Math.max(c.high_24h, price);
      c.low_24h = Math.min(c.low_24h, price);
      c.market_cap = price * c.circulating_supply;
      c.ath_change_percentage = ((price - c.ath) / c.ath) * 100;
      const spark = c.sparkline_in_7d.price;
      if (spark.length) spark[spark.length - 1] = price;
    }
    this.updatedAt = Date.now();
    this.#emit();
  }
}

export const market = new MarketStore();
