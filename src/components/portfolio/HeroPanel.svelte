<script lang="ts">
  import { Plus, ArrowUpRight } from '@lucide/svelte';
  import AnimatedNumber from '../AnimatedNumber.svelte';
  import ChangePill from '../ChangePill.svelte';
  import FlashPrice from '../FlashPrice.svelte';
  import HoloGlobe from '../three/HoloGlobe.svelte';
  import { market } from '../../lib/market.svelte';
  import { ui } from '../../lib/ui.svelte';
  import { coinColor } from '../../data/coins';
  import { formatUsd, formatSignedUsd, formatPct } from '../../lib/format';
  import type { Position, Summary } from '../../lib/stats';

  let { summary, positions }: { summary: Summary; positions: Position[] } = $props();

  /** The coins that orbit the globe (pulse on every price tick). */
  const ORBIT = ['bitcoin', 'ethereum', 'solana', 'dogecoin'];
  const orbitCoins = $derived(ORBIT.map((id) => market.byId.get(id)).filter((c) => c !== undefined));
  const best = $derived(positions.length ? positions.reduce((a, b) => (b.coin.price_change_percentage_24h > a.coin.price_change_percentage_24h ? b : a)) : null);
</script>

<section class="card relative mb-4 overflow-hidden" aria-labelledby="hero-title">
  <div class="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[60%]" aria-hidden="true">
    <div class="absolute top-1/2 left-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan/10 blur-3xl dark:bg-accent/8"></div>
  </div>

  <div class="relative grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
    <!-- Figures -->
    <div class="relative z-10 order-2 flex flex-col justify-center gap-6 border-t border-line p-5 sm:p-8 lg:order-1 lg:border-t-0 lg:border-r lg:py-10">
      <div>
        <h1 id="hero-title" class="kicker flex items-center gap-2">
          <span class="text-accent-ink">&gt;</span> Portfolio // net worth (USD)<span class="cursor-blink text-accent-ink">_</span>
        </h1>
        {#if market.loading}
          <div class="skeleton mt-4 h-14 w-64 sm:h-16 sm:w-80"></div>
          <div class="skeleton mt-4 h-6 w-48"></div>
        {:else}
          <AnimatedNumber value={summary.value} format={formatUsd} duration={1400} class="text-glow mt-3 block text-[40px] leading-none font-bold sm:text-6xl xl:text-[68px]" />
          <div class="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <ChangePill value={summary.change24hPct} size="md" />
            <AnimatedNumber value={summary.change24h} format={formatSignedUsd} class="font-semibold {summary.change24h >= 0 ? 'text-gain' : 'text-loss'}" />
            <span class="kicker">today</span>
          </div>
        {/if}
      </div>

      <dl class="grid grid-cols-3 divide-x divide-line border-y border-line">
        <div class="py-3 pr-3">
          <dt class="kicker text-[10px]">All-time P&amp;L</dt>
          <dd class="mt-1.5">
            <AnimatedNumber value={summary.pnl} format={formatSignedUsd} class="block text-[13px] font-semibold sm:text-base {summary.pnl >= 0 ? 'text-gain' : 'text-loss'}" />
            <span class="num text-[11px] {summary.pnl >= 0 ? 'text-gain' : 'text-loss'}">{formatPct(summary.pnlPct)}</span>
          </dd>
        </div>
        <div class="px-3 py-3">
          <dt class="kicker text-[10px]">Cost basis</dt>
          <dd class="mt-1.5"><AnimatedNumber value={summary.cost} format={formatUsd} class="block text-[13px] font-semibold sm:text-base" /></dd>
        </div>
        <div class="py-3 pl-3">
          <dt class="kicker text-[10px]">Best today</dt>
          <dd class="mt-1.5">
            {#if best}
              <span class="num block text-[13px] font-bold uppercase sm:text-base">{best.coin.symbol}</span>
              <ChangePill value={best.coin.price_change_percentage_24h} size="xs" soft={false} />
            {:else}
              <span class="text-muted">—</span>
            {/if}
          </dd>
        </div>
      </dl>

      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn-neon inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-bold text-on-accent transition hover:brightness-105 active:scale-[0.97]" onclick={() => ui.addHolding()}>
          <Plus size={17} strokeWidth={2.6} /> Add holding
        </button>
        <a href="#/markets" class="inline-flex h-11 items-center gap-2 rounded-lg border border-line-strong px-5 text-sm font-semibold transition hover:border-accent-ink hover:text-accent-ink active:scale-[0.97]">
          Open markets <ArrowUpRight size={16} />
        </a>
      </div>
    </div>

    <!-- Signature 3D scene -->
    <div class="relative order-1 lg:order-2">
      <div class="h-[300px] sm:h-[380px] lg:h-[470px]">
        <HoloGlobe coinIds={ORBIT} />
      </div>
      <p class="kicker pointer-events-none absolute top-4 left-5 hidden sm:block">tx_flow.live // orbit: btc eth sol doge</p>
      <ul class="absolute inset-x-3 bottom-3 grid grid-cols-4 gap-1.5 sm:inset-x-5 sm:bottom-5 sm:gap-2" aria-label="Orbiting coins">
        {#each orbitCoins as c (c.id)}
          {@const up = c.price_change_percentage_24h >= 0}
          <li>
            <a href="#/coin/{c.id}" class="block rounded-md border border-line bg-surface/85 px-2 py-1.5 transition hover:border-line-strong sm:px-2.5">
              <span class="num flex items-center gap-1.5 text-[11px] font-bold uppercase">
                <span class="h-1.5 w-1.5 rounded-full" style="background:{coinColor(c.id)}"></span>{c.symbol}
                <span class="ml-auto hidden font-semibold sm:inline {up ? 'text-gain' : 'text-loss'}">{up ? '▲' : '▼'}{formatPct(c.price_change_percentage_24h, false)}</span>
              </span>
              <FlashPrice value={c.current_price} class="block truncate text-[11px] text-muted sm:text-xs" />
            </a>
          </li>
        {/each}
      </ul>
    </div>
  </div>
</section>
