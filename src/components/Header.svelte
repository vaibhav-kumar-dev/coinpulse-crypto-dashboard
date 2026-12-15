<script lang="ts">
  import { LayoutDashboard, ChartCandlestick, Bell, Plus } from '@lucide/svelte';
  import ThemeToggle from './ThemeToggle.svelte';
  import DataBadge from './DataBadge.svelte';
  import Logo from './Logo.svelte';
  import Ticker from './Ticker.svelte';
  import { router } from '../lib/router.svelte';
  import { ui } from '../lib/ui.svelte';
  import { portfolio } from '../lib/portfolio.svelte';
  import type { View } from '../lib/types';

  const tabs: { view: View; label: string; icon: typeof Bell }[] = [
    { view: 'portfolio', label: 'Portfolio', icon: LayoutDashboard },
    { view: 'markets', label: 'Markets', icon: ChartCandlestick },
    { view: 'alerts', label: 'Alerts', icon: Bell },
  ];
  const active = $derived(tabs.findIndex((t) => t.view === router.view));
  const triggered = $derived(portfolio.alerts.filter((a) => a.triggeredAt).length);
</script>

<header class="sticky top-0 z-30 border-b border-line bg-bg">
  <Ticker />
  <div class="mx-auto flex h-14 max-w-[1280px] items-center gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
    <a href="#/" class="flex items-center gap-2.5 rounded-lg" aria-label="CoinPulse home">
      <Logo />
      <span class="leading-none">
        <span class="block text-[17px] font-bold tracking-[-0.02em] uppercase">Coin<span class="text-accent-ink text-glow">Pulse</span></span>
        <span class="kicker hidden text-[9px] sm:block">market terminal v2</span>
      </span>
    </a>

    <nav class="relative ml-6 hidden rounded-lg border border-line bg-surface p-1 md:flex" aria-label="Main">
      <span
        class="absolute top-1 bottom-1 left-1 w-[116px] rounded-md bg-accent btn-neon transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]"
        style="transform: translateX({active * 116}px)"
        aria-hidden="true"
      ></span>
      {#each tabs as t (t.view)}
        {@const Icon = t.icon}
        <a
          href={t.view === 'portfolio' ? '#/' : `#/${t.view}`}
          class="relative z-10 inline-flex w-[116px] items-center justify-center gap-2 rounded-md py-1.5 font-mono text-[12px] font-semibold tracking-wider uppercase transition-colors {router.view === t.view
            ? 'text-on-accent'
            : 'text-muted hover:text-fg'}"
          aria-current={router.view === t.view ? 'page' : undefined}
        >
          <Icon size={16} />
          {t.label}
          {#if t.view === 'alerts' && triggered}
            <span class="grid h-4 min-w-4 place-items-center rounded-full bg-loss px-1 text-[10px] font-bold text-white">{triggered}</span>
          {/if}
        </a>
      {/each}
    </nav>

    <div class="ml-auto flex items-center gap-2">
      <DataBadge />
      <ThemeToggle />
      <button
        type="button"
        class="btn-neon hidden h-10 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-bold text-on-accent transition hover:brightness-105 active:scale-[0.97] md:inline-flex"
        onclick={() => ui.addHolding()}
      >
        <Plus size={17} strokeWidth={2.5} /> Add holding
      </button>
    </div>
  </div>
</header>
