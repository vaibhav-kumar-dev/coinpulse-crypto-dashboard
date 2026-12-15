<script lang="ts">
  import { Activity } from '@lucide/svelte';
  import ChangePill from '../ChangePill.svelte';
  import ValueChart from './ValueChart.svelte';
  import { formatUsd, formatCompactUsd } from '../../lib/format';

  let { history, updatedAt }: { history: number[]; updatedAt: number } = $props();

  let chartHeight = $state(170);
  const weekChange = $derived(history.length > 1 ? ((history[history.length - 1] - history[0]) / history[0]) * 100 : 0);
  const high = $derived(history.length ? Math.max(...history) : 0);
  const low = $derived(history.length ? Math.min(...history) : 0);
  const swing = $derived(high - low);
</script>

<section class="card relative flex h-full flex-col overflow-hidden p-5 sm:p-6" aria-labelledby="perf-title">
  <div class="flex flex-wrap items-start justify-between gap-3">
    <div>
      <h2 id="perf-title" class="h-term flex items-center gap-2"><Activity size={17} class="text-accent-ink" /> Portfolio value</h2>
      <p class="kicker mt-1">7 days · hourly</p>
    </div>
    <ChangePill value={weekChange} size="md" />
  </div>

  <div class="relative mt-5 -mx-1 min-h-[170px] flex-1" bind:clientHeight={chartHeight}>
    <div class="absolute inset-0">
      <ValueChart data={history} endTime={updatedAt} height={Math.max(170, chartHeight)} />
    </div>
  </div>

  <dl class="mt-5 grid grid-cols-3 divide-x divide-line border-t border-line pt-4">
    <div class="pr-3">
      <dt class="kicker text-[10px]">7D high</dt>
      <dd class="num mt-1 text-sm font-semibold sm:text-base">{formatUsd(high)}</dd>
    </div>
    <div class="px-3">
      <dt class="kicker text-[10px]">7D low</dt>
      <dd class="num mt-1 text-sm font-semibold sm:text-base">{formatUsd(low)}</dd>
    </div>
    <div class="pl-3">
      <dt class="kicker text-[10px]">Swing</dt>
      <dd class="num mt-1 text-sm font-semibold sm:text-base">{formatCompactUsd(swing)}</dd>
    </div>
  </dl>
</section>
