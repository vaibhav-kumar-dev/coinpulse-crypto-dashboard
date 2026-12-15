<script lang="ts">
  import { flip } from 'svelte/animate';
  import { fly, fade } from 'svelte/transition';
  import { Star, ArrowRight } from '@lucide/svelte';
  import CoinIcon from '../CoinIcon.svelte';
  import FlashPrice from '../FlashPrice.svelte';
  import ChangePill from '../ChangePill.svelte';
  import Sparkline from '../Sparkline.svelte';
  import StarButton from '../StarButton.svelte';
  import EmptyState from '../EmptyState.svelte';
  import { market } from '../../lib/market.svelte';
  import { portfolio } from '../../lib/portfolio.svelte';
  import { dur } from '../../lib/motion';

  const coins = $derived(portfolio.watchlist.map((id) => market.byId.get(id)).filter((c) => c !== undefined));
</script>

<section class="card flex h-full flex-col overflow-hidden" aria-labelledby="watch-title">
  <div class="flex items-center justify-between p-5 pb-2 sm:p-6 sm:pb-3">
    <h2 id="watch-title" class="flex items-center gap-2 font-semibold tracking-tight"><Star size={17} class="text-warn" /> Watchlist</h2>
    <a href="#/markets" class="inline-flex items-center gap-1 rounded-lg text-sm font-semibold text-muted hover:text-fg">All markets <ArrowRight size={15} /></a>
  </div>
  {#if coins.length === 0}
    <EmptyState icon={Star} title="Your watchlist is empty" body="Star coins on the Markets page to keep an eye on them here.">
      <a href="#/markets" class="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-on-accent">Browse markets</a>
    </EmptyState>
  {:else}
    <ul class="px-2 pb-3 sm:px-3">
      {#each coins as c (c.id)}
        <li animate:flip={{ duration: dur(300) }} in:fly={{ x: -12, duration: dur(280) }} out:fade={{ duration: dur(150) }} class="flex items-center gap-1 rounded-xl hover:bg-surface-2/70">
          <a href="#/coin/{c.id}" class="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2.5">
            <CoinIcon id={c.id} symbol={c.symbol} image={c.image} size={32} />
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-semibold">{c.name}</span>
              <span class="block text-xs text-muted uppercase">{c.symbol}</span>
            </span>
            <Sparkline data={c.sparkline_in_7d.price} positive={c.price_change_percentage_7d_in_currency >= 0} width={84} height={28} class="hidden sm:block" />
            <span class="w-28 shrink-0 text-right">
              <FlashPrice value={c.current_price} class="text-sm font-semibold" />
              <span class="block"><ChangePill value={c.price_change_percentage_24h} size="xs" soft={false} /></span>
            </span>
          </a>
          <StarButton coinId={c.id} name={c.name} size={16} />
        </li>
      {/each}
    </ul>
  {/if}
</section>
