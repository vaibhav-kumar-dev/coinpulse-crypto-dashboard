const usd2 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 });
const qtyFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 });

/** Price with sensible precision: cents for >= $1, significant digits for small coins. */
export function formatPrice(value: number): string {
  if (!Number.isFinite(value)) return '$0.00';
  const abs = Math.abs(value);
  if (abs >= 1 || abs === 0) return usd2.format(value);
  const digits = abs >= 0.01 ? 4 : Math.min(10, 2 - Math.floor(Math.log10(abs)) + 2);
  return '$' + value.toFixed(digits).replace(/(\.\d*?[1-9])0+$/, '$1');
}

export function formatUsd(value: number): string {
  return usd2.format(Number.isFinite(value) ? value : 0);
}

export function formatSignedUsd(value: number): string {
  const s = usd2.format(Math.abs(value));
  return (value >= 0 ? '+' : '−') + s;
}

export function formatCompactUsd(value: number): string {
  return '$' + compact.format(value);
}

export function formatCompact(value: number): string {
  return compact.format(value);
}

export function formatPct(value: number, signed = true): string {
  const v = Number.isFinite(value) ? value : 0;
  const s = Math.abs(v).toFixed(2) + '%';
  if (!signed) return s;
  return (v >= 0 ? '+' : '−') + s;
}

export function formatQty(value: number): string {
  return qtyFmt.format(value);
}

export function timeAgo(ts: number, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 10) return 'just now';
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

export function priceDecimals(price: number): number {
  if (price >= 1000) return 2;
  if (price >= 1) return price >= 10 ? 2 : 3;
  if (price >= 0.01) return 4;
  return Math.min(10, 2 - Math.floor(Math.log10(price)) + 2);
}
