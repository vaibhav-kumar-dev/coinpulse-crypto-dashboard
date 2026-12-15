import type { View } from './types';

const VIEWS: View[] = ['portfolio', 'markets', 'alerts'];

function parse(hash: string): { view: View | null; coinId: string | null } {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'coin' && parts[1]) return { view: null, coinId: decodeURIComponent(parts[1]) };
  const view = VIEWS.includes(parts[0] as View) ? (parts[0] as View) : 'portfolio';
  return { view, coinId: null };
}

class Router {
  view = $state<View>('portfolio');
  coinId = $state<string | null>(null);

  constructor() {
    this.#sync();
    window.addEventListener('hashchange', () => this.#sync());
  }

  #sync(): void {
    const { view, coinId } = parse(location.hash);
    if (view) this.view = view;
    this.coinId = coinId;
  }

  go(view: View): void {
    location.hash = view === 'portfolio' ? '#/' : `#/${view}`;
    window.scrollTo({ top: 0 });
  }

  openCoin(id: string): void {
    location.hash = `#/coin/${encodeURIComponent(id)}`;
  }

  closeCoin(): void {
    location.hash = this.view === 'portfolio' ? '#/' : `#/${this.view}`;
  }
}

export const router = new Router();
