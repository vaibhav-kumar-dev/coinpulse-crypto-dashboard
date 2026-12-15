/**
 * Procedural coin artwork drawn on a 2D canvas: a colour map and a matching bump map,
 * so the glyph looks embossed under real lighting. Glyphs are generic shapes drawn in
 * code (no logos, no downloaded images and no reliance on special font glyphs).
 */

export type Glyph = 'btc' | 'eth' | 'sol' | 'doge' | 'letters';

export interface CoinArt {
  glyph: Glyph;
  /** Metal tint for the coin, e.g. gold for a BTC-style coin. */
  tint: string;
  /** Text for the `letters` glyph (ticker symbol). */
  text?: string;
}

const SIZE = 512;
const C = SIZE / 2;
const FONT = '"Space Grotesk Variable", "Space Grotesk", system-ui, sans-serif';

function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, (c) => c + c) : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Mix a hex colour toward white (amount > 0) or black (amount < 0). */
function shade(hex: string, amount: number): string {
  const [r, g, b] = rgb(hex);
  const t = amount < 0 ? 0 : 255;
  const k = Math.abs(amount);
  return `rgb(${Math.round(r + (t - r) * k)} ${Math.round(g + (t - g) * k)} ${Math.round(b + (t - b) * k)})`;
}

const GLYPHS: Record<string, Glyph> = { bitcoin: 'btc', ethereum: 'eth', solana: 'sol', dogecoin: 'doge' };
const TINTS: Record<string, string> = { bitcoin: '#f2b33d', ethereum: '#aab4f5', solana: '#46e3b7', dogecoin: '#d9b75c' };

/** Coin artwork for a market coin id (generic glyph for well-known coins, ticker letters otherwise). */
export function artFor(id: string, symbol: string, color: string): CoinArt {
  return { glyph: GLYPHS[id] ?? 'letters', tint: TINTS[id] ?? color, text: symbol.toUpperCase().slice(0, 4) };
}

function glyphPath(ctx: CanvasRenderingContext2D, art: CoinArt): void {
  ctx.beginPath();
  switch (art.glyph) {
    case 'btc': {
      // Bars that poke out of a bold "B", the familiar currency mark.
      for (const x of [C - 44, C + 4]) {
        ctx.rect(x, C - 150, 20, 44);
        ctx.rect(x, C + 106, 20, 44);
      }
      break;
    }
    case 'eth': {
      ctx.moveTo(C, C - 172);
      ctx.lineTo(C + 104, C + 6);
      ctx.lineTo(C, C + 62);
      ctx.lineTo(C - 104, C + 6);
      ctx.closePath();
      ctx.moveTo(C, C + 88);
      ctx.lineTo(C + 104, C + 30);
      ctx.lineTo(C, C + 172);
      ctx.lineTo(C - 104, C + 30);
      ctx.closePath();
      break;
    }
    case 'sol': {
      // Three slanted bars, the middle one leaning the other way.
      const L = C - 115;
      const R = C + 115;
      const h = 42;
      const skew = 40;
      [-86, -21, 44].forEach((y, i) => {
        const top = C + y;
        const bot = top + h;
        if (i === 1) {
          ctx.moveTo(L, top);
          ctx.lineTo(R - skew, top);
          ctx.lineTo(R, bot);
          ctx.lineTo(L + skew, bot);
        } else {
          ctx.moveTo(L + skew, top);
          ctx.lineTo(R, top);
          ctx.lineTo(R - skew, bot);
          ctx.lineTo(L, bot);
        }
        ctx.closePath();
      });
      break;
    }
    case 'doge': {
      ctx.rect(C - 118, C - 14, 92, 30);
      break;
    }
    default:
      break;
  }
}

function drawGlyph(ctx: CanvasRenderingContext2D, art: CoinArt, fill: string): void {
  ctx.fillStyle = fill;
  glyphPath(ctx, art);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (art.glyph === 'btc') {
    ctx.font = `700 270px ${FONT}`;
    ctx.fillText('B', C - 4, C + 10);
  } else if (art.glyph === 'doge') {
    ctx.font = `700 270px ${FONT}`;
    ctx.fillText('D', C + 10, C + 10);
  } else if (art.glyph === 'letters') {
    const text = art.text ?? '';
    const size = text.length > 3 ? 120 : text.length > 2 ? 150 : 200;
    ctx.font = `700 ${size}px ${FONT}`;
    ctx.fillText(text, C, C + 8);
  }
}

function rings(ctx: CanvasRenderingContext2D, light: string, dark: string): void {
  ctx.lineWidth = 7;
  ctx.strokeStyle = light;
  ctx.beginPath();
  ctx.arc(C, C, 214, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = dark;
  ctx.beginPath();
  ctx.arc(C, C, 200, 0, Math.PI * 2);
  ctx.stroke();
  // Fine milled ticks between the rings and the rim.
  ctx.lineWidth = 3;
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    const r0 = 224;
    const r1 = i % 5 === 0 ? 244 : 236;
    ctx.strokeStyle = i % 5 === 0 ? light : dark;
    ctx.beginPath();
    ctx.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0);
    ctx.lineTo(C + Math.cos(a) * r1, C + Math.sin(a) * r1);
    ctx.stroke();
  }
}

function canvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const el = document.createElement('canvas');
  el.width = el.height = SIZE;
  const ctx = el.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  return [el, ctx];
}

/** Colour map: brushed metal disc with an embossed glyph (shadow, highlight, body). */
export function drawFace(art: CoinArt): HTMLCanvasElement {
  const [el, ctx] = canvas();
  const g = ctx.createRadialGradient(C - 90, C - 110, 20, C, C, C);
  g.addColorStop(0, shade(art.tint, 0.55));
  g.addColorStop(0.45, art.tint);
  g.addColorStop(1, shade(art.tint, -0.45));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SIZE, SIZE);
  // Subtle concentric brushing.
  ctx.globalAlpha = 0.08;
  for (let r = 8; r < C; r += 6) {
    ctx.strokeStyle = r % 12 ? '#ffffff' : '#000000';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(C, C, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  rings(ctx, shade(art.tint, 0.5), shade(art.tint, -0.55));
  ctx.save();
  ctx.translate(7, 8);
  ctx.globalAlpha = 0.55;
  drawGlyph(ctx, art, shade(art.tint, -0.7));
  ctx.restore();
  ctx.save();
  ctx.translate(-3, -3);
  drawGlyph(ctx, art, shade(art.tint, 0.65));
  ctx.restore();
  drawGlyph(ctx, art, shade(art.tint, -0.12));
  return el;
}

/** Height map for the bump channel: raised glyph and rings on a flat field. */
export function drawBump(art: CoinArt): HTMLCanvasElement {
  const [el, ctx] = canvas();
  ctx.fillStyle = '#202020';
  ctx.fillRect(0, 0, SIZE, SIZE);
  rings(ctx, '#d0d0d0', '#6a6a6a');
  ctx.filter = 'blur(3px)';
  drawGlyph(ctx, art, '#ffffff');
  ctx.filter = 'none';
  return el;
}

/** Reeded edge: thin vertical ridges, repeated around the coin's rim. */
export function drawReeding(): HTMLCanvasElement {
  const el = document.createElement('canvas');
  el.width = 64;
  el.height = 8;
  const ctx = el.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  for (let x = 0; x < 64; x++) {
    const v = Math.round(128 + 110 * Math.sin((x / 64) * Math.PI * 2 * 4));
    ctx.fillStyle = `rgb(${v} ${v} ${v})`;
    ctx.fillRect(x, 0, 1, 8);
  }
  return el;
}

/** Soft round glow used for point sprites and pulse halos. */
export function drawGlow(inner = 0, peak = 0.18): HTMLCanvasElement {
  const el = document.createElement('canvas');
  el.width = el.height = 128;
  const ctx = el.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgba(255,255,255,${inner})`);
  g.addColorStop(peak, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.25)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return el;
}
