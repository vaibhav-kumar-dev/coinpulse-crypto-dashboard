<script lang="ts">
  import { flip } from 'svelte/animate';
  import { fly, fade } from 'svelte/transition';
  import { Plus, Pencil, Trash2, Coins } from '@lucide/svelte';
  import CoinIcon from '../CoinIcon.svelte';
  import FlashPrice from '../FlashPrice.svelte';
  import ChangePill from '../ChangePill.svelte';
  import Sparkline from '../Sparkline.svelte';
  import EmptyState from '../EmptyState.svelte';
  import { formatUsd, formatSignedUsd, formatPct, formatQty, formatPrice } from '../../lib/format';
  import { dur } from '../../lib/motion';
  import { portfolio } from '../../lib/portfolio.svelte';
  import { router } from '../../lib/router.svelte';
  import { toasts } from '../../lib/toast.svelte';
  import { ui } from '../../lib/ui.svelte';
  import type { Position } from '../../lib/stats';

  let { positions }: { positions: Position[] } = $props();

  function remove(p: Position) {
    const removed = portfolio.removeHolding(p.holding.id);
    if (!removed) return;
    toasts.push({
      kind: 'info',
      title: `${p.coin.name} removed`,
      body: 'The position was deleted from your portfolio.',
      action: { label: 'Undo', run: () => portfolio.restoreHolding(removed) },
    }, 6000);
  }
</script>

{#snippet actions(p: Position)}
  <div class="flex items-center justify-end gap-1">
    <button
      type="button"
      class="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-surface-3 hover:text-fg"
      aria-label="Edit {p.coin.name} holding"
      onclick={(e) => {
        e.stopPropagation();
        ui.editHolding(p.holding.id);
      }}><Pencil size={15} /></button
    >
    <button
      type="button"
      class="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-loss-soft hover:text-loss"
      aria-label="Remove {p.coin.name} holding"
      onclick={(e) => {
        e.stopPropagation();
        remove(p);
      }}><Trash2 size={15} /></button
    >
  </div>
{/snippet}

<section class="card overflow-hidden" aria-labelledby="holdings-title">
  <div class="flex items-center justify-between gap-3 p-5 pb-3 sm:p-6 sm:pb-4">
    <div>
      <h2 id="holdings-title" class="font-semibold tracking-tight">Holdings</h2>
      <p class="text-sm text-muted">Tap a coin for its chart and stats</p>
    </div>
    <button
      type="button"
      class="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line px-3 text-sm font-semibold transition hover:border-line-strong hover:bg-surface-2 active:scale-[0.97]"
      onclick={() => ui.addHolding()}
    >
      <Plus size={16} /> Add
    </button>
  </div>

  {#if positions.length === 0}
    <EmptyState icon={Coins} title="No holdings yet" body="Add the coins you own to track value, allocation and profit and loss.">
      <button type="button" class="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-on-accent" onclick={() => ui.addHolding()}>Add a holding</button>
      <button type="button" class="rounded-xl border border-line px-4 py-2 text-sm font-semibold hover:bg-surface-2" onclick={() => portfolio.reset()}>Load demo portfolio</button>
    </EmptyState>
  {:else}
    <!-- Desktop / tablet table -->
    <div class="hidden md:block">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-y border-line bg-surface-2/50 text-left text-xs font-medium text-muted">
            <th scope="col" class="py-2.5 pl-6 font-medium">Asset</th>
            <th scope="col" class="py-2.5 text-right font-medium">Price</th>
            <th scope="col" class="py-2.5 text-right font-medium">Holdings</th>
            <th scope="col" class="hidden py-2.5 text-right font-medium lg:table-cell">Avg buy</th>
            <th scope="col" class="py-2.5 text-right font-medium">P&amp;L</th>
            <th scope="col" class="hidden py-2.5 pl-6 font-medium lg:table-cell">7 days</th>
            <th scope="col" class="py-2.5 pr-4"><span class="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {#each positions as p, i (p.holding.id)}
            <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
            <tr
              class="group cursor-pointer border-b border-line transition-colors last:border-0 hover:bg-surface-2/60"
              animate:flip={{ duration: dur(350) }}
              in:fly={{ y: 10, duration: dur(320), delay: dur(i * 40) }}
              out:fade={{ duration: dur(160) }}
              onclick={() => router.openCoin(p.coin.id)}
            >
              <td class="py-3 pl-6">
                <a href="#/coin/{p.coin.id}" class="flex items-center gap-3 rounded-lg" onclick={(e) => e.stopPropagation()}>
                  <CoinIcon id={p.coin.id} symbol={p.coin.symbol} image={p.coin.image} />
                  <span>
                    <span class="block font-semibold">{p.coin.name}</span>
                    <span class="num block text-xs text-muted">{p.allocation.toFixed(1)}% · <span class="uppercase">{p.coin.symbol}</span></span>
                  </span>
                </a>
              </td>
              <td class="py-3 text-right">
                <FlashPrice value={p.coin.current_price} class="font-medium" />
                <span class="mt-0.5 block"><ChangePill value={p.coin.price_change_percentage_24h} size="xs" soft={false} /></span>
              </td>
              <td class="py-3 text-right">
                <span class="num block font-semibold">{formatUsd(p.value)}</span>
                <span class="num block text-xs text-muted">{formatQty(p.holding.quantity)} <span class="uppercase">{p.coin.symbol}</span></span>
              </td>
              <td class="num hidden py-3 text-right text-muted lg:table-cell">{formatPrice(p.holding.buyPrice)}</td>
              <td class="py-3 text-right">
                <span class="num block font-semibold {p.pnl >= 0 ? 'text-gain' : 'text-loss'}">{formatSignedUsd(p.pnl)}</span>
                <span class="num block text-xs {p.pnl >= 0 ? 'text-gain' : 'text-loss'}">{formatPct(p.pnlPct)}</span>
              </td>
              <td class="hidden py-3 pl-6 lg:table-cell">
                <Sparkline data={p.coin.sparkline_in_7d.price} positive={p.coin.price_change_percentage_7d_in_currency >= 0} width={112} height={34} />
              </td>
              <td class="py-3 pr-4">{@render actions(p)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <!-- Phone cards -->
    <ul class="divide-y divide-line border-t border-line md:hidden">
      {#each positions as p, i (p.holding.id)}
        <li animate:flip={{ duration: dur(350) }} in:fly={{ y: 10, duration: dur(320), delay: dur(i * 40) }} out:fade={{ duration: dur(160) }}>
          <div class="flex items-center gap-3 px-4 py-3.5">
            <a href="#/coin/{p.coin.id}" class="flex min-w-0 flex-1 items-center gap-3 rounded-lg">
              <CoinIcon id={p.coin.id} symbol={p.coin.symbol} image={p.coin.image} size={38} />
              <span class="min-w-0 flex-1">
                <span class="flex items-center gap-1.5">
                  <span class="truncate font-semibold">{p.coin.name}</span>
                  <ChangePill value={p.coin.price_change_percentage_24h} size="xs" soft={false} />
                </span>
                <span class="num block truncate text-xs text-muted">{formatQty(p.holding.quantity)} <span class="uppercase">{p.coin.symbol}</span> · avg {formatPrice(p.holding.buyPrice)}</span>
              </span>
              <span class="shrink-0 text-right">
                <span class="num block font-semibold">{formatUsd(p.value)}</span>
                <span class="num block text-xs font-medium {p.pnl >= 0 ? 'text-gain' : 'text-loss'}">{formatSignedUsd(p.pnl)} ({formatPct(p.pnlPct)})</span>
              </span>
            </a>
          </div>
          <div class="-mt-2 flex items-center justify-between gap-3 px-4 pb-3 pl-[66px]">
            <span class="num text-xs text-faint">Price <FlashPrice value={p.coin.current_price} class="text-muted" /></span>
            {@render actions(p)}
          </div>
        </li>
      {/each}
    </ul>
  {/if}
</section>
