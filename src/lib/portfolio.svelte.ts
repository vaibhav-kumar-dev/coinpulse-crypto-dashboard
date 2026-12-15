import type { AlertCondition, Coin, Holding, PriceAlert } from './types';
import { demoAlerts, demoHoldings, demoWatchlist } from '../data/demo';
import { load, save, uid } from './storage';

class PortfolioStore {
  holdings = $state<Holding[]>(load('holdings', demoHoldings()));
  watchlist = $state<string[]>(load('watchlist', demoWatchlist()));
  alerts = $state<PriceAlert[]>(load('alerts', demoAlerts()));

  #persist(): void {
    save('holdings', this.holdings);
    save('watchlist', this.watchlist);
    save('alerts', this.alerts);
  }

  holdingFor(coinId: string): Holding | undefined {
    return this.holdings.find((h) => h.coinId === coinId);
  }

  /** Adds a position, merging into an existing one (weighted average buy price). Returns true when merged. */
  addHolding(coinId: string, quantity: number, buyPrice: number): boolean {
    const existing = this.holdingFor(coinId);
    if (existing) {
      const qty = existing.quantity + quantity;
      existing.buyPrice = (existing.quantity * existing.buyPrice + quantity * buyPrice) / qty;
      existing.quantity = qty;
      this.#persist();
      return true;
    }
    this.holdings.push({ id: uid(), coinId, quantity, buyPrice, addedAt: Date.now() });
    this.#persist();
    return false;
  }

  updateHolding(id: string, quantity: number, buyPrice: number): void {
    const h = this.holdings.find((x) => x.id === id);
    if (!h) return;
    h.quantity = quantity;
    h.buyPrice = buyPrice;
    this.#persist();
  }

  removeHolding(id: string): Holding | undefined {
    const h = this.holdings.find((x) => x.id === id);
    this.holdings = this.holdings.filter((x) => x.id !== id);
    this.#persist();
    return h;
  }

  restoreHolding(h: Holding): void {
    if (this.holdingFor(h.coinId)) return;
    this.holdings.push(h);
    this.#persist();
  }

  isWatched(coinId: string): boolean {
    return this.watchlist.includes(coinId);
  }

  toggleWatch(coinId: string): boolean {
    const on = !this.isWatched(coinId);
    this.watchlist = on ? [...this.watchlist, coinId] : this.watchlist.filter((id) => id !== coinId);
    this.#persist();
    return on;
  }

  addAlert(coinId: string, condition: AlertCondition, target: number): void {
    this.alerts.unshift({ id: uid(), coinId, condition, target, createdAt: Date.now(), triggeredAt: null, triggerPrice: null });
    this.#persist();
  }

  removeAlert(id: string): void {
    this.alerts = this.alerts.filter((a) => a.id !== id);
    this.#persist();
  }

  rearmAlert(id: string): void {
    const a = this.alerts.find((x) => x.id === id);
    if (!a) return;
    a.triggeredAt = null;
    a.triggerPrice = null;
    this.#persist();
  }

  /** Marks alerts whose price crossed the target; returns the newly triggered ones. */
  evaluateAlerts(byId: Map<string, Coin>): PriceAlert[] {
    const fired: PriceAlert[] = [];
    for (const a of this.alerts) {
      if (a.triggeredAt) continue;
      const price = byId.get(a.coinId)?.current_price;
      if (price === undefined) continue;
      const hit = a.condition === 'above' ? price >= a.target : price <= a.target;
      if (hit) {
        a.triggeredAt = Date.now();
        a.triggerPrice = price;
        fired.push(a);
      }
    }
    if (fired.length) this.#persist();
    return fired;
  }

  reset(): void {
    this.holdings = demoHoldings();
    this.watchlist = demoWatchlist();
    this.alerts = demoAlerts();
    this.#persist();
  }
}

export const portfolio = new PortfolioStore();
