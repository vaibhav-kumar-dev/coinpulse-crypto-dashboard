<script lang="ts">
  import { market } from '../lib/market.svelte';
  import { formatPrice, formatPct } from '../lib/format';
  import FlashPrice from './FlashPrice.svelte';

  /** Live marquee of every tracked coin across the top of the app. */
  const coins = $derived([...market.coins].sort((a, b) => a.market_cap_rank - b.market_cap_rank));
</script>

<div class="marquee-wrap relative h-8 overflow-hidden border-b border-line bg-surface/70 motion-reduce:overflow-x-auto motion-reduce:no-scrollbar" role="region" aria-label="Live price ticker">
  {#if market.loading}
    <p class="kicker flex h-full items-center gap-2 px-4"><span class="text-accent-ink">&gt;</span> connecting to market feed<span class="cursor-blink">_</span></p>
  {:else}
    <div class="marquee flex h-full w-max items-center" style="--marquee-dur:{Math.max(40, coins.length * 3.6)}s">
      {#each [0, 1] as copy (copy)}
        <ul class="flex h-full items-center" aria-hidden={copy === 1 ? 'true' : undefined}>
          {#each coins as c (c.id)}
            {@const up = c.price_change_percentage_24h >= 0}
            <li class="flex h-full items-center">
              <a
                href="#/coin/{c.id}"
                class="num flex h-full items-center gap-2 px-4 text-[12px] whitespace-nowrap transition-colors hover:bg-surface-2"
                tabindex={copy === 1 ? -1 : undefined}
                aria-label="{c.name} {formatPrice(c.current_price)}, {formatPct(c.price_change_percentage_24h)} in 24 hours"
              >
                <span class="font-bold text-fg uppercase">{c.symbol}</span>
                <FlashPrice value={c.current_price} class="text-muted" />
                <span class="font-semibold {up ? 'text-gain' : 'text-loss'}">{up ? '▲' : '▼'} {formatPct(c.price_change_percentage_24h, false)}</span>
              </a>
              <span class="h-3 w-px bg-line-strong" aria-hidden="true"></span>
            </li>
          {/each}
        </ul>
      {/each}
    </div>
  {/if}
</div>
