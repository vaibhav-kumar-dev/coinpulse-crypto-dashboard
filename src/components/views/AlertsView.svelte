<script lang="ts">
  import { fly, fade, slide } from 'svelte/transition';
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';
  import { Bell } from '@lucide/svelte';
  import AlertForm from '../alerts/AlertForm.svelte';
  import AlertRow from '../alerts/AlertRow.svelte';
  import EmptyState from '../EmptyState.svelte';
  import Skeleton from '../Skeleton.svelte';
  import { market } from '../../lib/market.svelte';
  import { portfolio } from '../../lib/portfolio.svelte';
  import { toasts } from '../../lib/toast.svelte';
  import { dur } from '../../lib/motion';

  type Tab = 'all' | 'watching' | 'triggered';
  let tab = $state<Tab>('all');

  const counts = $derived({
    all: portfolio.alerts.length,
    watching: portfolio.alerts.filter((a) => !a.triggeredAt).length,
    triggered: portfolio.alerts.filter((a) => a.triggeredAt).length,
  });

  const rows = $derived(
    portfolio.alerts
      .filter((a) => (tab === 'all' ? true : tab === 'watching' ? !a.triggeredAt : !!a.triggeredAt))
      .flatMap((a) => {
        const coin = market.byId.get(a.coinId);
        return coin ? [{ alert: a, coin }] : [];
      }),
  );

  const tabs: { key: Tab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'watching', label: 'Watching' },
    { key: 'triggered', label: 'Triggered' },
  ];
  const tabIndex = $derived(tabs.findIndex((t) => t.key === tab));

  const enter = (i: number) => ({ y: 18, duration: dur(520), delay: dur(i * 80), easing: cubicOut });
</script>

<div class="mb-6" in:fly={enter(0)}>
  <p class="kicker flex items-center gap-2"><span class="text-accent-ink">&gt;</span> alerts // price triggers<span class="cursor-blink text-accent-ink">_</span></p>
  <h1 class="h-page mt-2 text-[44px] uppercase sm:text-7xl">Price alerts</h1>
  <p class="mt-3 max-w-xl text-sm text-muted">Stored in this browser. An alert turns to “Triggered” when the price crosses your target.</p>
</div>

{#if market.loading}
  <Skeleton variant="table" />
{:else}
  <div class="grid items-start gap-4 lg:grid-cols-12">
    <div class="lg:sticky lg:top-24 lg:col-span-5" in:fly={enter(1)}>
      <AlertForm />
    </div>
    <section class="card overflow-hidden lg:col-span-7" in:fly={enter(2)} aria-labelledby="alert-list-title">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4 sm:px-5">
        <h2 id="alert-list-title" class="h-term">Your alerts</h2>
        <div class="relative grid grid-cols-3 rounded-xl bg-surface-2 p-1 text-xs font-semibold" role="tablist" aria-label="Filter alerts">
          <span
            class="absolute top-1 bottom-1 left-1 w-[calc((100%-8px)/3)] rounded-lg bg-surface shadow-sm transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] dark:bg-surface-3"
            style="transform: translateX({tabIndex * 100}%)"
            aria-hidden="true"
          ></span>
          {#each tabs as t (t.key)}
            <button
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              class="relative px-3 py-1.5 whitespace-nowrap {tab === t.key ? 'text-fg' : 'text-muted'}"
              onclick={() => (tab = t.key)}
            >
              {t.label} <span class="num text-faint">{counts[t.key]}</span>
            </button>
          {/each}
        </div>
      </div>
      {#if rows.length === 0}
        <div in:fade={{ duration: dur(200) }}>
          <EmptyState
            icon={Bell}
            title={tab === 'triggered' ? 'Nothing triggered yet' : 'No alerts here'}
            body={tab === 'triggered' ? 'When a price crosses one of your targets it shows up here.' : 'Create an alert with the form to start watching a price.'}
          />
        </div>
      {:else}
        <ul class="divide-y divide-line">
          {#each rows as r (r.alert.id)}
            <li animate:flip={{ duration: dur(320) }} in:fly={{ y: -10, duration: dur(300) }} out:slide={{ duration: dur(220) }}>
              <AlertRow
                alert={r.alert}
                coin={r.coin}
                onremove={() => {
                  portfolio.removeAlert(r.alert.id);
                  toasts.push({ kind: 'info', title: 'Alert deleted' });
                }}
                onrearm={() => {
                  portfolio.rearmAlert(r.alert.id);
                  toasts.push({ kind: 'success', title: 'Alert re-armed', body: 'It will trigger again when the price crosses the target.' });
                }}
              />
            </li>
          {/each}
        </ul>
      {/if}
    </section>
  </div>
{/if}
