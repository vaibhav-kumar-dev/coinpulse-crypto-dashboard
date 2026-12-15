<script lang="ts">
  import { fly } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import SummaryCard from '../portfolio/SummaryCard.svelte';
  import AllocationCard from '../portfolio/AllocationCard.svelte';
  import HoldingsCard from '../portfolio/HoldingsCard.svelte';
  import WatchlistCard from '../portfolio/WatchlistCard.svelte';
  import AlertsMini from '../portfolio/AlertsMini.svelte';
  import Skeleton from '../Skeleton.svelte';
  import { market } from '../../lib/market.svelte';
  import { portfolio } from '../../lib/portfolio.svelte';
  import { buildPositions, summarize, portfolioHistory } from '../../lib/stats';
  import { dur } from '../../lib/motion';

  const positions = $derived(buildPositions(portfolio.holdings, market.byId));
  const summary = $derived(summarize(positions));
  const history = $derived(portfolioHistory(positions));

  const enter = (i: number) => ({ y: 18, duration: dur(520), delay: dur(i * 80), easing: cubicOut });
</script>

<div class="mb-6 flex flex-wrap items-end justify-between gap-2" in:fly={enter(0)}>
  <div>
    <h1 class="text-2xl font-bold tracking-tight sm:text-3xl">Portfolio</h1>
    <p class="mt-1 text-sm text-muted">Your crypto positions at a glance, priced in USD.</p>
  </div>
</div>

{#if market.loading}
  <Skeleton />
{:else}
  <div class="grid gap-4 lg:grid-cols-12">
    <div class="lg:col-span-8" in:fly={enter(1)}>
      <SummaryCard {summary} {positions} {history} updatedAt={market.updatedAt} />
    </div>
    <div class="lg:col-span-4" in:fly={enter(2)}>
      <AllocationCard {positions} total={summary.value} />
    </div>
    <div class="lg:col-span-12" in:fly={enter(3)}>
      <HoldingsCard {positions} />
    </div>
    <div class="lg:col-span-7" in:fly={enter(4)}>
      <WatchlistCard />
    </div>
    <div class="lg:col-span-5" in:fly={enter(5)}>
      <AlertsMini />
    </div>
  </div>
{/if}
