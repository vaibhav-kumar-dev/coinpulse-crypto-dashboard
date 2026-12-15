<script lang="ts">
  import { onMount } from 'svelte';
  import { fly } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import Header from './components/Header.svelte';
  import BottomNav from './components/BottomNav.svelte';
  import Footer from './components/Footer.svelte';
  import Toasts from './components/Toasts.svelte';
  import PortfolioView from './components/views/PortfolioView.svelte';
  import MarketsView from './components/views/MarketsView.svelte';
  import AlertsView from './components/views/AlertsView.svelte';
  import CoinDrawer from './components/coin/CoinDrawer.svelte';
  import HoldingModal from './components/HoldingModal.svelte';
  import ConfirmReset from './components/ConfirmReset.svelte';
  import { market } from './lib/market.svelte';
  import { portfolio } from './lib/portfolio.svelte';
  import { router } from './lib/router.svelte';
  import { toasts } from './lib/toast.svelte';
  import { ui } from './lib/ui.svelte';
  import { formatPrice } from './lib/format';
  import { dur } from './lib/motion';

  const drawerCoin = $derived(router.coinId ? market.byId.get(router.coinId) : undefined);

  onMount(() => {
    market.onUpdate(() => {
      for (const a of portfolio.evaluateAlerts(market.byId)) {
        const c = market.byId.get(a.coinId);
        if (!c) continue;
        toasts.push(
          {
            kind: 'alert',
            title: `${c.name} is ${a.condition} ${formatPrice(a.target)}`,
            body: `Price alert triggered at ${formatPrice(a.triggerPrice ?? c.current_price)}.`,
          },
          7000,
        );
      }
    });
    void market.start();
  });
</script>

<a href="#main" class="sr-only z-[70] rounded-lg bg-surface px-3 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>

<Header />

<main id="main" class="mx-auto max-w-[1280px] px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
  {#key router.view}
    <div in:fly={{ y: 8, duration: dur(300), easing: cubicOut }}>
      {#if router.view === 'markets'}
        <MarketsView />
      {:else if router.view === 'alerts'}
        <AlertsView />
      {:else}
        <PortfolioView />
      {/if}
    </div>
  {/key}
</main>

<Footer />
<BottomNav />

{#if drawerCoin}
  <CoinDrawer coin={drawerCoin} />
{/if}

{#if ui.holdingModal.open}
  <HoldingModal />
{/if}

{#if ui.confirmReset}
  <ConfirmReset />
{/if}

<Toasts />
