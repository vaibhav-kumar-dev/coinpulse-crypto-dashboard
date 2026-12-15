<script lang="ts">
  import { Bell, BellRing, ArrowRight } from '@lucide/svelte';
  import CoinIcon from '../CoinIcon.svelte';
  import EmptyState from '../EmptyState.svelte';
  import { market } from '../../lib/market.svelte';
  import { portfolio } from '../../lib/portfolio.svelte';
  import { formatPrice } from '../../lib/format';

  const rows = $derived(
    [...portfolio.alerts]
      .sort((a, b) => Number(!!b.triggeredAt) - Number(!!a.triggeredAt) || b.createdAt - a.createdAt)
      .slice(0, 4)
      .map((a) => ({ alert: a, coin: market.byId.get(a.coinId) })),
  );
  const active = $derived(portfolio.alerts.filter((a) => !a.triggeredAt).length);
  const fired = $derived(portfolio.alerts.length - active);
</script>

<section class="card flex h-full flex-col" aria-labelledby="alerts-mini-title">
  <div class="flex items-center justify-between p-5 pb-2 sm:p-6 sm:pb-3">
    <h2 id="alerts-mini-title" class="flex items-center gap-2 font-semibold tracking-tight"><Bell size={17} class="text-cyan" /> Price alerts</h2>
    <a href="#/alerts" class="inline-flex items-center gap-1 rounded-lg text-sm font-semibold text-muted hover:text-fg">Manage <ArrowRight size={15} /></a>
  </div>
  {#if rows.length === 0}
    <EmptyState icon={Bell} title="No alerts" body="Get a heads-up in the app when a coin crosses your target price.">
      <a href="#/alerts" class="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-on-accent">Create an alert</a>
    </EmptyState>
  {:else}
    <div class="mx-5 mb-3 grid grid-cols-2 gap-2 sm:mx-6">
      <div class="rounded-xl bg-surface-2/70 px-3 py-2">
        <span class="block text-xs text-muted">Watching</span><span class="num text-lg font-semibold">{active}</span>
      </div>
      <div class="rounded-xl bg-surface-2/70 px-3 py-2">
        <span class="block text-xs text-muted">Triggered</span><span class="num text-lg font-semibold text-warn">{fired}</span>
      </div>
    </div>
    <ul class="px-3 pb-3">
      {#each rows as { alert, coin } (alert.id)}
        {#if coin}
          <li class="flex items-center gap-3 rounded-xl px-2 py-2">
            <CoinIcon id={coin.id} symbol={coin.symbol} image={coin.image} size={28} />
            <span class="min-w-0 flex-1 text-sm">
              <span class="font-semibold uppercase">{coin.symbol}</span>
              <span class="text-muted">{alert.condition}</span>
              <span class="num font-semibold">{formatPrice(alert.target)}</span>
            </span>
            {#if alert.triggeredAt}
              <span class="inline-flex items-center gap-1 rounded-full bg-warn-soft px-2 py-0.5 text-[11px] font-semibold text-warn"><BellRing size={12} /> Triggered</span>
            {:else}
              <span class="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-muted"><span class="h-1.5 w-1.5 rounded-full bg-cyan"></span> Watching</span>
            {/if}
          </li>
        {/if}
      {/each}
    </ul>
  {/if}
</section>
