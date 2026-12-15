<script lang="ts">
  import { Tween } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import { BellRing, Trash2, RotateCcw, TrendingUp, TrendingDown } from '@lucide/svelte';
  import CoinIcon from '../CoinIcon.svelte';
  import FlashPrice from '../FlashPrice.svelte';
  import { formatPrice, formatPct, timeAgo } from '../../lib/format';
  import { dur } from '../../lib/motion';
  import type { Coin, PriceAlert } from '../../lib/types';

  let { alert, coin, onremove, onrearm }: { alert: PriceAlert; coin: Coin; onremove: () => void; onrearm: () => void } = $props();

  const triggered = $derived(!!alert.triggeredAt);
  /** How close the price is to the target (100% = reached). */
  const closeness = $derived.by(() => {
    if (triggered) return 100;
    const p = coin.current_price;
    const ratio = alert.condition === 'above' ? p / alert.target : alert.target / p;
    return Math.max(0, Math.min(100, ratio * 100));
  });
  const away = $derived(((alert.target - coin.current_price) / coin.current_price) * 100);

  const bar = new Tween(0, { duration: dur(900), easing: cubicOut });
  $effect(() => {
    bar.target = closeness;
  });
</script>

<div class="flex items-start gap-3 p-4 sm:items-center sm:px-5">
  <a href="#/coin/{coin.id}" class="shrink-0 rounded-full"><CoinIcon id={coin.id} symbol={coin.symbol} image={coin.image} size={38} /></a>
  <div class="min-w-0 flex-1">
    <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span class="font-semibold">{coin.name}</span>
      <span class="inline-flex items-center gap-1 text-sm {alert.condition === 'above' ? 'text-gain' : 'text-loss'}">
        {#if alert.condition === 'above'}<TrendingUp size={14} />{:else}<TrendingDown size={14} />{/if}
        {alert.condition}
        <span class="num font-semibold">{formatPrice(alert.target)}</span>
      </span>
      {#if triggered}
        <span class="inline-flex items-center gap-1 rounded-full bg-warn-soft px-2 py-0.5 text-[11px] font-semibold text-warn">
          <span class="ring inline-flex"><BellRing size={12} /></span> Triggered
        </span>
      {:else}
        <span class="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-muted">
          <span class="pulse-dot h-1.5 w-1.5 rounded-full bg-cyan text-cyan"></span> Watching
        </span>
      {/if}
    </div>
    <div class="mt-2 flex items-center gap-3">
      <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3" role="progressbar" aria-label="Progress to target" aria-valuenow={Math.round(closeness)} aria-valuemin={0} aria-valuemax={100}>
        <div class="h-full rounded-full {triggered ? 'bg-warn' : 'bg-gradient-to-r from-cyan to-accent'}" style="width:{bar.current}%"></div>
      </div>
      <span class="num w-24 shrink-0 text-right text-xs text-muted">
        {#if triggered && alert.triggeredAt}
          hit {timeAgo(alert.triggeredAt)}
        {:else}
          {formatPct(away)} away
        {/if}
      </span>
    </div>
    <p class="mt-1.5 text-xs text-faint">
      Now <FlashPrice value={coin.current_price} class="text-muted" />
      {#if triggered && alert.triggerPrice}· triggered at <span class="num">{formatPrice(alert.triggerPrice)}</span>{/if}
    </p>
  </div>
  <div class="flex shrink-0 items-center gap-1">
    {#if triggered}
      <button type="button" class="grid h-9 w-9 place-items-center rounded-lg text-muted transition hover:bg-surface-2 hover:text-fg" aria-label="Re-arm {coin.name} alert" title="Re-arm" onclick={onrearm}>
        <RotateCcw size={16} />
      </button>
    {/if}
    <button type="button" class="grid h-9 w-9 place-items-center rounded-lg text-muted transition hover:bg-loss-soft hover:text-loss" aria-label="Delete {coin.name} alert" title="Delete" onclick={onremove}>
      <Trash2 size={16} />
    </button>
  </div>
</div>
