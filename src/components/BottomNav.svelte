<script lang="ts">
  import { LayoutDashboard, ChartCandlestick, Bell, Plus } from '@lucide/svelte';
  import { router } from '../lib/router.svelte';
  import { ui } from '../lib/ui.svelte';
  import { portfolio } from '../lib/portfolio.svelte';

  const triggered = $derived(portfolio.alerts.filter((a) => a.triggeredAt).length);
</script>

<nav
  class="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
  aria-label="Main"
>
  <div class="mx-auto grid h-16 max-w-md grid-cols-4 items-center px-2">
    {#snippet tab(view: 'portfolio' | 'markets' | 'alerts', label: string, Icon: typeof Bell)}
      <a
        href={view === 'portfolio' ? '#/' : `#/${view}`}
        class="relative flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors {router.view === view
          ? 'text-fg'
          : 'text-faint'}"
        aria-current={router.view === view ? 'page' : undefined}
      >
        <span class="relative grid h-7 w-12 place-items-center rounded-full transition-all duration-300 {router.view === view ? 'bg-accent/25 dark:bg-accent/15' : ''}">
          <Icon size={19} strokeWidth={router.view === view ? 2.4 : 2} class={router.view === view ? 'text-accent-ink' : ''} />
          {#if view === 'alerts' && triggered}
            <span class="absolute -top-0.5 right-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-loss px-1 text-[9px] font-bold text-white">{triggered}</span>
          {/if}
        </span>
        {label}
      </a>
    {/snippet}
    {@render tab('portfolio', 'Portfolio', LayoutDashboard)}
    {@render tab('markets', 'Markets', ChartCandlestick)}
    {@render tab('alerts', 'Alerts', Bell)}
    <button
      type="button"
      class="flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold text-faint transition active:scale-95"
      onclick={() => ui.addHolding()}
    >
      <span class="grid h-7 w-12 place-items-center rounded-full bg-accent text-on-accent shadow-[0_6px_18px_-6px_var(--accent)]">
        <Plus size={19} strokeWidth={2.6} />
      </span>
      Add
    </button>
  </div>
</nav>
