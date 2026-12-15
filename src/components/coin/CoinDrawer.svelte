<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { fly, fade } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import { X, BellPlus, Plus, Pencil, Info } from '@lucide/svelte';
  import MiniCoin from '../three/MiniCoin.svelte';
  import FlashPrice from '../FlashPrice.svelte';
  import ChangePill from '../ChangePill.svelte';
  import StarButton from '../StarButton.svelte';
  import PriceChart from './PriceChart.svelte';
  import RangeTabs from './RangeTabs.svelte';
  import { fetchChart } from '../../lib/api';
  import { market } from '../../lib/market.svelte';
  import { portfolio } from '../../lib/portfolio.svelte';
  import { router } from '../../lib/router.svelte';
  import { ui } from '../../lib/ui.svelte';
  import { dur, lockScroll } from '../../lib/motion';
  import { formatCompactUsd, formatCompact, formatPrice, formatPct, formatUsd, formatSignedUsd, formatQty } from '../../lib/format';
  import type { Coin, DataSource, PricePoint } from '../../lib/types';

  let { coin }: { coin: Coin } = $props();

  let days = $state(7);
  let points = $state<PricePoint[]>([]);
  let chartSource = $state<DataSource>('demo');
  let loading = $state(true);
  let panel: HTMLElement | undefined = $state();
  const isPhone = window.matchMedia('(max-width: 767px)').matches;

  let request = 0;
  $effect(() => {
    const id = coin.id;
    const d = days;
    const id_ = ++request;
    loading = true;
    const snapshot = untrack(() => $state.snapshot(market.byId.get(id) ?? coin)) as Coin;
    const allowLive = untrack(() => market.source !== 'demo');
    void fetchChart(snapshot, d, allowLive).then((res) => {
      if (id_ !== request) return;
      points = res.points;
      chartSource = res.source;
      loading = false;
    });
  });

  const rangeChange = $derived(points.length > 1 ? ((coin.current_price - points[0][1]) / points[0][1]) * 100 : 0);
  const holding = $derived(portfolio.holdings.find((h) => h.coinId === coin.id));
  const position = $derived.by(() => {
    if (!holding) return null;
    const value = holding.quantity * coin.current_price;
    const cost = holding.quantity * holding.buyPrice;
    return { value, cost, pnl: value - cost, pnlPct: cost ? ((value - cost) / cost) * 100 : 0 };
  });
  const rangePos = $derived(coin.high_24h > coin.low_24h ? ((coin.current_price - coin.low_24h) / (coin.high_24h - coin.low_24h)) * 100 : 50);
  const rangeLabel = $derived(days === 1 ? '24h' : days === 365 ? '1y' : `${days}d`);

  onMount(() => {
    const prev = document.activeElement as HTMLElement | null;
    requestAnimationFrame(() => panel?.focus());
    const unlock = lockScroll();
    return () => {
      unlock();
      prev?.focus?.();
    };
  });

  function enter(node: Element) {
    return isPhone ? fly(node, { y: 600, duration: dur(420), easing: cubicOut, opacity: 1 }) : fly(node, { x: 560, duration: dur(420), easing: cubicOut, opacity: 1 });
  }
  function leave(node: Element) {
    return isPhone ? fly(node, { y: 600, duration: dur(260), opacity: 1 }) : fly(node, { x: 560, duration: dur(260), opacity: 1 });
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && !e.defaultPrevented && !ui.holdingModal.open && !ui.confirmReset) router.closeCoin();
  }

  function setAlert() {
    ui.alertPrefill = coin.id;
    router.go('alerts');
  }
</script>

<svelte:window {onkeydown} />

<div class="fixed inset-0 z-40" role="presentation">
  <button type="button" tabindex="-1" class="absolute inset-0 cursor-default bg-black/55" aria-label="Close details" onclick={() => router.closeCoin()} transition:fade={{ duration: dur(220) }}></button>
  <div
    bind:this={panel}
    tabindex="-1"
    class="absolute inset-x-0 bottom-0 flex max-h-[94dvh] flex-col overflow-hidden rounded-t-3xl border border-line bg-surface shadow-2xl outline-none dark:border-line-strong dark:shadow-[0_0_80px_-30px_rgb(200_255_61/0.5)] md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-[560px] md:rounded-none md:rounded-l-3xl"
    aria-labelledby="coin-title"
    role="dialog"
    aria-modal="true"
    in:enter
    out:leave
  >
    <div class="mx-auto mt-2.5 h-1 w-10 rounded-full bg-line-strong md:hidden" aria-hidden="true"></div>
    <header class="flex items-center gap-3 border-b border-line px-5 py-4 sm:px-6">
      {#key coin.id}
        <MiniCoin id={coin.id} symbol={coin.symbol} image={coin.image} size={52} />
      {/key}
      <div class="min-w-0 flex-1">
        <h2 id="coin-title" class="truncate text-xl font-bold tracking-tight">{coin.name}</h2>
        <p class="flex items-center gap-2 text-xs text-muted">
          <span class="num rounded bg-accent px-1.5 py-0.5 font-bold text-on-accent uppercase">{coin.symbol}</span>
          <span class="num">RANK #{coin.market_cap_rank}</span>
        </p>
      </div>
      <StarButton coinId={coin.id} name={coin.name} size={19} />
      <button type="button" class="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-fg" aria-label="Close details" onclick={() => router.closeCoin()}>
        <X size={19} />
      </button>
    </header>

    <div class="flex-1 overflow-y-auto overscroll-contain px-5 pt-5 pb-8 sm:px-6">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <FlashPrice value={coin.current_price} class="text-3xl font-bold tracking-tight sm:text-4xl" />
          <div class="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <ChangePill value={coin.price_change_percentage_24h} size="sm" />
            <span class="text-faint">24h</span>
            {#if !loading}
              <span class="text-faint" in:fade>·</span>
              <span class="num font-semibold {rangeChange >= 0 ? 'text-gain' : 'text-loss'}" in:fade>{formatPct(rangeChange)}</span>
              <span class="text-faint" in:fade>{rangeLabel}</span>
            {/if}
          </div>
        </div>
        <RangeTabs bind:value={days} />
      </div>

      <div class="relative mt-5 h-[260px] sm:h-[290px]">
        {#if points.length}
          <PriceChart {points} livePrice={coin.current_price} {days} />
        {/if}
        {#if loading}
          <div class="absolute inset-0 flex flex-col justify-end gap-2 bg-surface/60 p-2" transition:fade={{ duration: dur(200) }}>
            <div class="skeleton h-full w-full rounded-xl opacity-70"></div>
          </div>
        {/if}
      </div>
      <p class="mt-2 flex items-center gap-1.5 text-[11px] text-faint">
        <span class="h-1.5 w-1.5 rounded-full {chartSource === 'live' ? 'bg-gain' : chartSource === 'cached' ? 'bg-warn' : 'bg-cyan'}"></span>
        {chartSource === 'live' ? 'Live chart data from CoinGecko' : chartSource === 'cached' ? 'Cached chart data' : 'Generated demo history (API unavailable)'}
      </p>

      {#if position && holding}
        <section class="mt-6 rounded-2xl border border-line bg-surface-2/60 p-4" aria-label="Your position">
          <div class="flex items-center justify-between">
            <h3 class="kicker">Your position</h3>
            <button type="button" class="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-muted hover:bg-surface-3 hover:text-fg" onclick={() => ui.editHolding(holding.id)}>
              <Pencil size={13} /> Edit
            </button>
          </div>
          <dl class="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div><dt class="text-xs text-muted">Holdings</dt><dd class="num font-semibold">{formatQty(holding.quantity)} <span class="uppercase">{coin.symbol}</span></dd></div>
            <div><dt class="text-xs text-muted">Value</dt><dd class="num font-semibold">{formatUsd(position.value)}</dd></div>
            <div><dt class="text-xs text-muted">Avg buy price</dt><dd class="num font-semibold">{formatPrice(holding.buyPrice)}</dd></div>
            <div>
              <dt class="text-xs text-muted">Profit / loss</dt>
              <dd class="num font-semibold {position.pnl >= 0 ? 'text-gain' : 'text-loss'}">{formatSignedUsd(position.pnl)} <span class="text-xs">({formatPct(position.pnlPct)})</span></dd>
            </div>
          </dl>
        </section>
      {/if}

      <section class="mt-6" aria-label="Key statistics">
        <h3 class="kicker">Key stats</h3>
        <div class="mt-3 rounded-2xl border border-line p-4">
          <div class="flex justify-between text-xs text-muted"><span>24h low</span><span>24h high</span></div>
          <div class="relative mt-2 h-1.5 rounded-full bg-gradient-to-r from-loss/60 via-warn/50 to-gain/60">
            <span
              class="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-fg shadow transition-[left] duration-700"
              style="left:{Math.max(0, Math.min(100, rangePos))}%"
            ></span>
          </div>
          <div class="num mt-2 flex justify-between text-sm font-semibold"><span>{formatPrice(coin.low_24h)}</span><span>{formatPrice(coin.high_24h)}</span></div>
        </div>
        <dl class="mt-3 grid grid-cols-2 gap-3 text-sm">
          {#snippet stat(label: string, value: string, extra?: string, tone?: string)}
            <div class="rounded-2xl border border-line p-3.5">
              <dt class="text-xs text-muted">{label}</dt>
              <dd class="num mt-1 font-semibold">{value}{#if extra}<span class="ml-1.5 text-xs {tone ?? 'text-muted'}">{extra}</span>{/if}</dd>
            </div>
          {/snippet}
          {@render stat('Market cap', formatCompactUsd(coin.market_cap))}
          {@render stat('Volume 24h', formatCompactUsd(coin.total_volume))}
          {@render stat('Circulating supply', formatCompact(coin.circulating_supply), coin.symbol.toUpperCase())}
          {@render stat('Max supply', coin.max_supply ? formatCompact(coin.max_supply) : '∞', coin.max_supply ? coin.symbol.toUpperCase() : 'no cap')}
          {@render stat('All-time high', formatPrice(coin.ath))}
          {@render stat('From ATH', formatPct(coin.ath_change_percentage), undefined, undefined)}
        </dl>
      </section>

      <div class="mt-6 grid grid-cols-2 gap-2">
        <button type="button" class="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold transition hover:bg-surface-2 active:scale-[0.98]" onclick={setAlert}>
          <BellPlus size={16} /> Set alert
        </button>
        <button
          type="button"
          class="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-on-accent transition hover:brightness-105 active:scale-[0.98]"
          onclick={() => (holding ? ui.editHolding(holding.id) : ui.addHolding(coin.id))}
        >
          {#if holding}<Pencil size={16} /> Edit holding{:else}<Plus size={16} /> Add to portfolio{/if}
        </button>
      </div>

      <p class="mt-5 flex items-start gap-2 text-xs text-faint"><Info size={14} class="mt-px shrink-0" /> Not financial advice. Demo app: figures may be delayed or simulated.</p>
    </div>
  </div>
</div>
