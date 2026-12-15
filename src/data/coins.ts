/** Static reference data for the 20 tracked coins: brand colour, demo snapshot and volatility. */
export interface CoinSeed {
  id: string;
  symbol: string;
  name: string;
  color: string;
  price: number;
  change24h: number;
  change7d: number;
  supply: number;
  maxSupply: number | null;
  volumeRatio: number;
  ath: number;
  /** Annualised volatility used to generate realistic demo history. */
  vol: number;
}

export const COIN_SEEDS: CoinSeed[] = [
  { id: 'bitcoin', symbol: 'btc', name: 'Bitcoin', color: '#f7931a', price: 97342.18, change24h: 1.84, change7d: 4.92, supply: 19_795_000, maxSupply: 21_000_000, volumeRatio: 0.021, ath: 108_268, vol: 0.5 },
  { id: 'ethereum', symbol: 'eth', name: 'Ethereum', color: '#7b8cff', price: 3468.55, change24h: 2.71, change7d: 6.35, supply: 120_450_000, maxSupply: null, volumeRatio: 0.06, ath: 4_878.26, vol: 0.65 },
  { id: 'tether', symbol: 'usdt', name: 'Tether', color: '#26a17b', price: 1.0002, change24h: 0.01, change7d: -0.02, supply: 139_800_000_000, maxSupply: null, volumeRatio: 0.45, ath: 1.32, vol: 0.004 },
  { id: 'binancecoin', symbol: 'bnb', name: 'BNB', color: '#f3ba2f', price: 702.44, change24h: -0.62, change7d: 2.14, supply: 144_000_000, maxSupply: 200_000_000, volumeRatio: 0.018, ath: 793.35, vol: 0.45 },
  { id: 'solana', symbol: 'sol', name: 'Solana', color: '#14f195', price: 214.87, change24h: 3.95, change7d: 9.68, supply: 476_000_000, maxSupply: null, volumeRatio: 0.035, ath: 263.21, vol: 0.85 },
  { id: 'ripple', symbol: 'xrp', name: 'XRP', color: '#3d8bfd', price: 2.3412, change24h: -1.37, change7d: 3.04, supply: 57_300_000_000, maxSupply: 100_000_000_000, volumeRatio: 0.05, ath: 3.4, vol: 0.8 },
  { id: 'usd-coin', symbol: 'usdc', name: 'USDC', color: '#2775ca', price: 0.9999, change24h: -0.01, change7d: 0.01, supply: 42_100_000_000, maxSupply: null, volumeRatio: 0.15, ath: 1.17, vol: 0.004 },
  { id: 'cardano', symbol: 'ada', name: 'Cardano', color: '#3468d1', price: 0.9821, change24h: -2.18, change7d: -4.6, supply: 35_100_000_000, maxSupply: 45_000_000_000, volumeRatio: 0.03, ath: 3.09, vol: 0.85 },
  { id: 'dogecoin', symbol: 'doge', name: 'Dogecoin', color: '#c2a633', price: 0.3594, change24h: 5.42, change7d: 12.31, supply: 147_400_000_000, maxSupply: null, volumeRatio: 0.06, ath: 0.7316, vol: 1.0 },
  { id: 'tron', symbol: 'trx', name: 'TRON', color: '#ef0027', price: 0.2588, change24h: 0.44, change7d: -1.12, supply: 86_200_000_000, maxSupply: null, volumeRatio: 0.03, ath: 0.4313, vol: 0.55 },
  { id: 'avalanche-2', symbol: 'avax', name: 'Avalanche', color: '#e84142', price: 41.86, change24h: -3.21, change7d: -6.84, supply: 410_000_000, maxSupply: 720_000_000, volumeRatio: 0.04, ath: 144.96, vol: 0.95 },
  { id: 'chainlink', symbol: 'link', name: 'Chainlink', color: '#2a5ada', price: 24.17, change24h: 4.08, change7d: 11.2, supply: 638_000_000, maxSupply: 1_000_000_000, volumeRatio: 0.05, ath: 52.7, vol: 0.9 },
  { id: 'polkadot', symbol: 'dot', name: 'Polkadot', color: '#e6007a', price: 7.812, change24h: -1.95, change7d: -3.48, supply: 1_530_000_000, maxSupply: null, volumeRatio: 0.035, ath: 54.98, vol: 0.85 },
  { id: 'the-open-network', symbol: 'ton', name: 'Toncoin', color: '#0098ea', price: 5.614, change24h: 0.87, change7d: -2.05, supply: 2_550_000_000, maxSupply: null, volumeRatio: 0.02, ath: 8.25, vol: 0.75 },
  { id: 'shiba-inu', symbol: 'shib', name: 'Shiba Inu', color: '#ffa409', price: 0.00002351, change24h: 2.36, change7d: 5.77, supply: 589_250_000_000_000, maxSupply: null, volumeRatio: 0.05, ath: 0.00008616, vol: 1.1 },
  { id: 'litecoin', symbol: 'ltc', name: 'Litecoin', color: '#a6a9aa', price: 108.42, change24h: 1.12, change7d: 3.86, supply: 75_400_000, maxSupply: 84_000_000, volumeRatio: 0.07, ath: 410.26, vol: 0.7 },
  { id: 'bitcoin-cash', symbol: 'bch', name: 'Bitcoin Cash', color: '#8dc351', price: 468.9, change24h: -0.88, change7d: 1.47, supply: 19_820_000, maxSupply: 21_000_000, volumeRatio: 0.05, ath: 3785.82, vol: 0.75 },
  { id: 'uniswap', symbol: 'uni', name: 'Uniswap', color: '#ff007a', price: 14.21, change24h: 6.14, change7d: 15.42, supply: 600_500_000, maxSupply: 1_000_000_000, volumeRatio: 0.06, ath: 44.92, vol: 1.0 },
  { id: 'stellar', symbol: 'xlm', name: 'Stellar', color: '#7d8a99', price: 0.4236, change24h: -2.74, change7d: -5.19, supply: 30_400_000_000, maxSupply: 50_001_806_812, volumeRatio: 0.04, ath: 0.8756, vol: 0.85 },
  { id: 'near', symbol: 'near', name: 'NEAR Protocol', color: '#00c08b', price: 5.947, change24h: 1.63, change7d: -0.74, supply: 1_210_000_000, maxSupply: null, volumeRatio: 0.06, ath: 20.44, vol: 0.95 },
];

export const COIN_IDS = COIN_SEEDS.map((c) => c.id);

const seedById = new Map(COIN_SEEDS.map((c) => [c.id, c]));

export function seedFor(id: string): CoinSeed | undefined {
  return seedById.get(id);
}

export function coinColor(id: string): string {
  return seedById.get(id)?.color ?? '#8a9590';
}
