<script lang="ts">
  import { fly, fade } from 'svelte/transition';
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';
  import { Search, X, ArrowUp, ArrowDown, Star, SearchX } from '@lucide/svelte';
  import CoinIcon from '../CoinIcon.svelte';
  import FlashPrice from '../FlashPrice.svelte';
  import ChangePill from '../ChangePill.svelte';
  import Sparkline from '../Sparkline.svelte';
  import StarButton from '../StarButton.svelte';
  import EmptyState from '../EmptyState.svelte';
  import Skeleton from '../Skeleton.svelte';
  import { market } from '../../lib/market.svelte';
  import { portfolio } from '../../lib/portfolio.svelte';
  import { router } from '../../lib/router.svelte';
  import { formatCompactUsd } from '../../lib/format';
  import { dur } from '../../lib/motion';
  import type { Coin } from '../../lib/types';

  type SortKey = 'rank' | 'name' | 'price' | 'change24h' | 'change7d' | 'marketCap' | 'volume';

  let query = $state('');
  let filter = $state<'all' | 'watchlist'>('all');
  let sortKey = $state<SortKey>('rank');
  let asc = $state(true);

  const getters: Record<SortKey, (c: Coin) => number | string> = {
    rank: (c) => c.market_cap_rank,
    name: (c) => c.name.toLowerCase(),
    price: (c) => c.current_price,
    change24h: (c) => c.price_change_percentage_24h,
    change7d: (c) => c.price_change_percentage_7d_in_currency,
    marketCap: (c) => c.market_cap,
    volume: (c) => c.total_volume,
  };

  const rows = $derived.by(() => {
    const q = query.trim().toLowerCase();
    const g = getters[sortKey];
    return market.coins
      .filter((c) => filter === 'all' || portfolio.watchlist.includes(c.id))
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.symbol.includes(q))
      .sort((a, b) => {
        const va = g(a);
        const vb = g(b);
        const cmp = typeof va === 'string' ? va.localeCompare(vb as string) : va - (vb as number);
        return asc ? cmp : -cmp;
      });
  });

  function sortBy(key: SortKey) {
    if (sortKey === key) asc = !asc;
    else {
      sortKey = key;
      asc = key === 'rank' || key === 'name';
    }
  }

  const columns: { key: SortKey; label: string; cls: string }[] = [
    { key: 'price', label: 'Price', cls: 'text-right' },
    { key: 'change24h', label: '24h', cls: 'text-right' },
    { key: 'change7d', label: '7d', cls: 'text-right hidden lg:table-cell' },
    { key: 'marketCap', label: 'Market cap', cls: 'text-right' },
    { key: 'volume', label: 'Volume 24h', cls: 'text-right hidden xl:table-cell' },
  ];

  const enter = (i: number) => ({ y: 18, duration: dur(520), delay: dur(i * 80), easing: cubicOut });
</script>

<div class="mb-6" in:fly={enter(0)}>
  <p class="kicker flex items-center gap-2"><span class="text-accent-ink">&gt;</span> markets // spot · usd<span class="cursor-blink text-accent-ink">_</span></p>
  <h1 class="h-page mt-2 text-[44px] uppercase sm:text-7xl">Markets</h1>
  <p class="mt-3 max-w-xl text-sm text-muted">Top 20 coins by market cap. Star a coin to add it to your watchlist.</p>
</div>

<div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center" in:fly={enter(1)}>
  <label class="relative flex-1 sm:max-w-sm">
    <span class="sr-only">Search coins</span>
    <Search size={17} class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-faint" />
    <input
      type="search"
      bind:value={query}
      placeholder="Search by name or symbol"
      class="h-11 w-full rounded-xl border border-line bg-surface pr-10 pl-10 text-sm outline-none placeholder:text-faint focus:border-cyan focus:ring-4 focus:ring-cyan/15 [&::-webkit-search-cancel-button]:hidden"
      onkeydown={(e) => e.key === 'Escape' && (query = '')}
    />
    {#if query}
      <button
        type="button"
        class="absolute top-1/2 right-2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-faint hover:bg-surface-2 hover:text-fg"
        aria-label="Clear search"
        onclick={() => (query = '')}
        transition:fade={{ duration: dur(120) }}><X size={15} /></button
      >
    {/if}
  </label>

  <div class="flex items-center gap-2">
    <div class="relative grid grid-cols-2 rounded-xl border border-line bg-surface p-1 text-sm font-semibold" role="group" aria-label="Filter coins">
      <span
        class="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-surface-3 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]"
        style="transform: translateX({filter === 'all' ? 0 : 100}%)"
        aria-hidden="true"
      ></span>
      <button type="button" class="relative px-4 py-1.5 {filter === 'all' ? 'text-fg' : 'text-muted'}" aria-pressed={filter === 'all'} onclick={() => (filter = 'all')}>All</button>
      <button
        type="button"
        class="relative inline-flex items-center gap-1.5 px-4 py-1.5 {filter === 'watchlist' ? 'text-fg' : 'text-muted'}"
        aria-pressed={filter === 'watchlist'}
        onclick={() => (filter = 'watchlist')}
      >
        <Star size={14} class="text-warn" fill="currentColor" /> {portfolio.watchlist.length}
      </button>
    </div>
    <label class="relative md:hidden">
      <span class="sr-only">Sort by</span>
      <select
        bind:value={sortKey}
        class="h-11 appearance-none rounded-xl border border-line bg-surface pr-3 pl-3 text-sm font-semibold outline-none focus:border-cyan"
        onchange={() => (asc = sortKey === 'rank' || sortKey === 'name')}
      >
        <option value="rank">Rank</option>
        <option value="price">Price</option>
        <option value="change24h">24h change</option>
        <option value="change7d">7d change</option>
        <option value="marketCap">Market cap</option>
        <option value="name">Name</option>
      </select>
    </label>
    <button
      type="button"
      class="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface text-muted md:hidden"
      aria-label={asc ? 'Sort descending' : 'Sort ascending'}
      onclick={() => (asc = !asc)}
    >
      {#if asc}<ArrowUp size={16} />{:else}<ArrowDown size={16} />{/if}
    </button>
  </div>
</div>

{#if market.loading}
  <Skeleton variant="table" />
{:else}
  <section class="card overflow-hidden" in:fly={enter(2)} aria-label="Coin markets">
    {#if rows.length === 0}
      {#if filter === 'watchlist' && !query}
        <EmptyState icon={Star} title="No starred coins" body="Tap the star next to any coin to add it to your watchlist.">
          <button type="button" class="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-on-accent" onclick={() => (filter = 'all')}>Show all coins</button>
        </EmptyState>
      {:else}
        <EmptyState icon={SearchX} title="No coins found" body={`Nothing matches “${query}”. Try a name like Solana or a symbol like SOL.`}>
          <button type="button" class="rounded-xl border border-line px-4 py-2 text-sm font-semibold hover:bg-surface-2" onclick={() => (query = '')}>Clear search</button>
        </EmptyState>
      {/if}
    {:else}
      <table class="hidden w-full text-sm md:table">
        <thead>
          <tr class="border-b border-line bg-surface-2/50 text-xs text-muted">
            <th scope="col" class="w-12 py-2.5 pl-3"><span class="sr-only">Watchlist</span></th>
            {#snippet sortHead(key: SortKey, label: string, cls: string)}
              <th scope="col" class="py-2.5 font-medium {cls}" aria-sort={sortKey === key ? (asc ? 'ascending' : 'descending') : 'none'}>
                <button type="button" class="inline-flex items-center gap-1 rounded-md hover:text-fg {sortKey === key ? 'text-fg' : ''}" onclick={() => sortBy(key)}>
                  {label}
                  {#if sortKey === key}
                    {#if asc}<ArrowUp size={12} />{:else}<ArrowDown size={12} />{/if}
                  {/if}
                </button>
              </th>
            {/snippet}
            {@render sortHead('rank', '#', 'w-10 text-left')}
            {@render sortHead('name', 'Coin', 'text-left')}
            {#each columns as col (col.key)}
              {@render sortHead(col.key, col.label, col.cls)}
            {/each}
            <th scope="col" class="py-2.5 pr-6 pl-6 text-right font-medium">Last 7 days</th>
          </tr>
        </thead>
        <tbody>
          {#each rows as c (c.id)}
            <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
            <tr
              class="cursor-pointer border-b border-line transition-colors last:border-0 hover:bg-surface-2/60"
              animate:flip={{ duration: dur(380) }}
              in:fade={{ duration: dur(250) }}
              onclick={() => router.openCoin(c.id)}
            >
              <td class="py-2.5 pl-3"><StarButton coinId={c.id} name={c.name} /></td>
              <td class="num py-2.5 text-muted">{c.market_cap_rank}</td>
              <td class="py-2.5">
                <a href="#/coin/{c.id}" class="flex items-center gap-3 rounded-lg" onclick={(e) => e.stopPropagation()}>
                  <CoinIcon id={c.id} symbol={c.symbol} image={c.image} size={32} />
                  <span class="font-semibold">{c.name}</span>
                  <span class="text-xs font-medium text-faint uppercase">{c.symbol}</span>
                </a>
              </td>
              <td class="py-2.5 text-right"><FlashPrice value={c.current_price} class="font-semibold" /></td>
              <td class="py-2.5 text-right"><ChangePill value={c.price_change_percentage_24h} size="xs" /></td>
              <td class="hidden py-2.5 text-right lg:table-cell"><ChangePill value={c.price_change_percentage_7d_in_currency} size="xs" soft={false} /></td>
              <td class="num py-2.5 text-right">{formatCompactUsd(c.market_cap)}</td>
              <td class="num hidden py-2.5 text-right text-muted xl:table-cell">{formatCompactUsd(c.total_volume)}</td>
              <td class="py-2.5 pr-6 pl-6"><Sparkline data={c.sparkline_in_7d.price} positive={c.price_change_percentage_7d_in_currency >= 0} width={120} height={36} class="ml-auto" /></td>
            </tr>
          {/each}
        </tbody>
      </table>

      <ul class="divide-y divide-line md:hidden">
        {#each rows as c (c.id)}
          <li class="flex items-center gap-1 pr-3 pl-1" animate:flip={{ duration: dur(380) }} in:fade={{ duration: dur(250) }}>
            <StarButton coinId={c.id} name={c.name} />
            <a href="#/coin/{c.id}" class="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg py-3">
              <CoinIcon id={c.id} symbol={c.symbol} image={c.image} size={34} />
              <span class="min-w-0 flex-1">
                <span class="block truncate font-semibold">{c.name}</span>
                <span class="num block truncate text-xs text-muted"><span class="uppercase">{c.symbol}</span> · {formatCompactUsd(c.market_cap)}</span>
              </span>
              <Sparkline data={c.sparkline_in_7d.price} positive={c.price_change_percentage_7d_in_currency >= 0} width={56} height={28} fill={false} class="shrink-0" />
              <span class="w-[86px] shrink-0 text-right">
                <FlashPrice value={c.current_price} class="text-sm font-semibold" />
                <span class="block"><ChangePill value={c.price_change_percentage_24h} size="xs" soft={false} /></span>
              </span>
            </a>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
  <p class="mt-3 text-xs text-faint">Market data: CoinGecko public API when reachable, otherwise bundled demo data. Demo data only, not financial advice.</p>
{/if}
