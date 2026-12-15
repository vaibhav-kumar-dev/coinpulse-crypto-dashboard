<script lang="ts">
  import { RefreshCw } from '@lucide/svelte';
  import { onMount } from 'svelte';
  import { market } from '../lib/market.svelte';
  import { timeAgo } from '../lib/format';

  let { compact = false }: { compact?: boolean } = $props();

  let now = $state(Date.now());
  onMount(() => {
    const t = setInterval(() => (now = Date.now()), 5000);
    return () => clearInterval(t);
  });

  const meta = $derived(
    market.source === 'live'
      ? { label: 'Live', dot: 'bg-gain text-gain', tone: 'text-gain', hint: 'Live prices from the CoinGecko API, refreshed every 60 seconds.' }
      : market.source === 'cached'
        ? { label: 'Cached', dot: 'bg-warn text-warn', tone: 'text-warn', hint: 'The API is busy, showing the last live prices we saved.' }
        : { label: 'Demo data', dot: 'bg-cyan text-cyan', tone: 'text-cyan', hint: 'CoinGecko is unavailable or rate-limited, so bundled demo data is shown. Tap to retry.' },
  );
</script>

<button
  type="button"
  class="group inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-xs font-semibold transition hover:border-line-strong hover:bg-surface-2"
  title={meta.hint}
  aria-label="{meta.label}. {meta.hint} Updated {timeAgo(market.updatedAt, now)}. Refresh prices."
  onclick={() => market.refresh()}
  disabled={market.refreshing}
>
  {#if market.loading}
    <span class="skeleton h-2 w-2 rounded-full"></span>
    <span class="text-muted">Connecting…</span>
  {:else}
    <span class="h-2 w-2 rounded-full {meta.dot} {market.source === 'live' ? 'pulse-dot' : ''}"></span>
    <span class={meta.tone}>{meta.label}</span>
    {#if !compact}
      <span class="hidden text-faint lg:inline">· {timeAgo(market.updatedAt, now)}</span>
      <RefreshCw size={13} class="text-faint transition group-hover:text-muted {market.refreshing ? 'animate-spin' : ''}" />
    {/if}
  {/if}
</button>
