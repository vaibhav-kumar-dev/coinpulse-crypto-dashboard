export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image?: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d_in_currency: number;
  circulating_supply: number;
  max_supply: number | null;
  ath: number;
  ath_change_percentage: number;
  sparkline_in_7d: { price: number[] };
}

export type DataSource = 'live' | 'cached' | 'demo';

export type PricePoint = [time: number, price: number];

export interface Holding {
  id: string;
  coinId: string;
  quantity: number;
  buyPrice: number;
  addedAt: number;
}

export type AlertCondition = 'above' | 'below';

export interface PriceAlert {
  id: string;
  coinId: string;
  condition: AlertCondition;
  target: number;
  createdAt: number;
  triggeredAt: number | null;
  triggerPrice: number | null;
}

export type View = 'portfolio' | 'markets' | 'alerts';
