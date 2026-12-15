<script lang="ts">
  import { Wallet, Trophy, PiggyBank } from '@lucide/svelte';
  import AnimatedNumber from '../AnimatedNumber.svelte';
  import ChangePill from '../ChangePill.svelte';
  import CoinIcon from '../CoinIcon.svelte';
  import ValueChart from './ValueChart.svelte';
  import { formatUsd, formatSignedUsd, formatPct } from '../../lib/format';
  import type { Position, Summary } from '../../lib/stats';

  let { summary, positions, history, updatedAt }: { summary: Summary; positions: Position[]; history: number[]; updatedAt: number } = $props();

  const best = $derived(positions.length ? positions.reduce((a, b) => (b.coin.price_change_percentage_24h > a.coin.price_change_percentage_24h ? b : a)) : null);
  let chartHeight = $state(150);
  const weekChange = $derived(history.length > 1 ? ((history[history.length - 1] - history[0]) / history[0]) * 100 : 0);
</script>

<section class="card relative flex h-full flex-col overflow-hidden p-5 sm:p-6" aria-labelledby="balance-title">
  <div class="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-accent/20 blur-3xl dark:bg-accent/10" aria-hidden="true"></div>
  <div class="relative flex flex-wrap items-start justify-between gap-3">
    <div>
      <p id="balance-title" class="flex items-center gap-2 text-sm font-medium text-muted">
        <Wallet size={15} /> Total balance
      </p>
      <AnimatedNumber value={summary.value} format={formatUsd} duration={1200} class="mt-2 block text-[34px] leading-none font-bold tracking-tight sm:text-5xl" />
      <div class="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <ChangePill value={summary.change24hPct} size="md" />
        <AnimatedNumber value={summary.change24h} format={formatSignedUsd} class="font-semibold {summary.change24h >= 0 ? 'text-gain' : 'text-loss'}" />
        <span class="text-faint">today</span>
        <span class="num text-xs font-semibold sm:hidden {weekChange >= 0 ? 'text-gain' : 'text-loss'}"><span class="font-medium text-faint">· 7D</span> {formatPct(weekChange)}</span>
      </div>
    </div>
    <div class="hidden rounded-xl border border-line bg-surface-2/60 px-3 py-2 text-right text-xs sm:block">
      <span class="block text-faint">7D performance</span>
      <span class="num font-semibold {weekChange >= 0 ? 'text-gain' : 'text-loss'}">{formatPct(weekChange)}</span>
    </div>
  </div>

  <div class="relative mt-6 -mx-1 min-h-[150px] flex-1" bind:clientHeight={chartHeight}>
    <div class="absolute inset-0">
      <ValueChart data={history} endTime={updatedAt} height={Math.max(150, chartHeight)} />
    </div>
  </div>

  <dl class="relative mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
    <div class="col-span-2 rounded-2xl border border-line bg-surface-2/50 p-3.5 sm:col-span-1">
      <dt class="flex items-center gap-1.5 text-xs font-medium text-muted">All-time P&amp;L</dt>
      <dd class="mt-1.5 flex flex-wrap items-baseline gap-x-2">
        <AnimatedNumber value={summary.pnl} format={formatSignedUsd} class="text-lg font-semibold {summary.pnl >= 0 ? 'text-gain' : 'text-loss'}" />
        <span class="num text-xs font-semibold {summary.pnl >= 0 ? 'text-gain' : 'text-loss'}">{formatPct(summary.pnlPct)}</span>
      </dd>
    </div>
    <div class="rounded-2xl border border-line bg-surface-2/50 p-3.5">
      <dt class="flex items-center gap-1.5 text-xs font-medium text-muted"><PiggyBank size={13} /> Cost basis</dt>
      <dd class="mt-1.5"><AnimatedNumber value={summary.cost} format={formatUsd} class="text-lg font-semibold" /></dd>
    </div>
    <div class="rounded-2xl border border-line bg-surface-2/50 p-3.5">
      <dt class="flex items-center gap-1.5 text-xs font-medium text-muted"><Trophy size={13} /> Best today</dt>
      <dd class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
        {#if best}
          <CoinIcon id={best.coin.id} symbol={best.coin.symbol} image={best.coin.image} size={24} />
          <span class="font-semibold uppercase">{best.coin.symbol}</span>
          <ChangePill value={best.coin.price_change_percentage_24h} size="xs" />
        {:else}
          <span class="text-muted">—</span>
        {/if}
      </dd>
    </div>
  </dl>
</section>
