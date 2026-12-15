<script lang="ts">
  import { BellPlus, ChevronDown } from '@lucide/svelte';
  import CoinIcon from '../CoinIcon.svelte';
  import { market } from '../../lib/market.svelte';
  import { portfolio } from '../../lib/portfolio.svelte';
  import { toasts } from '../../lib/toast.svelte';
  import { ui } from '../../lib/ui.svelte';
  import { formatPrice, formatPct, priceDecimals } from '../../lib/format';
  import { shake } from '../../lib/motion';
  import type { AlertCondition } from '../../lib/types';

  const conditions: AlertCondition[] = ['above', 'below'];
  let coinId = $state(ui.alertPrefill ?? 'bitcoin');
  let condition = $state<AlertCondition>('above');
  let target = $state('');
  let touched = $state(false);
  let targetWrap: HTMLDivElement | undefined = $state();

  $effect(() => {
    if (ui.alertPrefill) {
      coinId = ui.alertPrefill;
      ui.alertPrefill = null;
    }
  });

  const coin = $derived(market.byId.get(coinId));
  const price = $derived(coin?.current_price ?? 0);
  const value = $derived(Number(target.replace(/[,\s$]/g, '')));
  const distance = $derived(price && value ? ((value - price) / price) * 100 : 0);

  const error = $derived.by(() => {
    if (!target.trim()) return 'Enter a target price.';
    if (!Number.isFinite(value) || value <= 0) return 'Enter a price greater than 0.';
    if (value > 10_000_000) return 'That price looks too high.';
    if (condition === 'above' && value <= price) return `Target must be above the current price (${formatPrice(price)}).`;
    if (condition === 'below' && value >= price) return `Target must be below the current price (${formatPrice(price)}).`;
    return '';
  });

  function preset(pct: number) {
    condition = pct > 0 ? 'above' : 'below';
    const v = price * (1 + pct / 100);
    target = v.toFixed(priceDecimals(v));
    touched = false;
  }

  function submit(e: SubmitEvent) {
    e.preventDefault();
    touched = true;
    if (error || !coin) {
      shake(targetWrap);
      return;
    }
    portfolio.addAlert(coinId, condition, value);
    toasts.push({ kind: 'success', title: 'Alert created', body: `${coin.symbol.toUpperCase()} ${condition} ${formatPrice(value)}` });
    target = '';
    touched = false;
  }
</script>

<form class="card p-5 sm:p-6" onsubmit={submit} novalidate aria-labelledby="new-alert-title">
  <h2 id="new-alert-title" class="flex items-center gap-2 font-semibold tracking-tight"><BellPlus size={17} class="text-cyan" /> New price alert</h2>
  <p class="mt-1 text-sm text-muted">Alerts are checked on every price update while the app is open.</p>

  <div class="mt-5 space-y-4">
    <div>
      <label for="alert-coin" class="mb-1.5 block text-sm font-medium">Coin</label>
      <div class="relative">
        {#if coin}
          <span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"><CoinIcon id={coin.id} symbol={coin.symbol} image={coin.image} size={24} /></span>
        {/if}
        <select
          id="alert-coin"
          bind:value={coinId}
          class="h-11 w-full appearance-none rounded-xl border border-line bg-surface-2/50 pr-10 pl-12 text-sm font-semibold outline-none focus:border-cyan focus:ring-4 focus:ring-cyan/15"
        >
          {#each market.coins as c (c.id)}
            <option value={c.id}>{c.name} ({c.symbol.toUpperCase()})</option>
          {/each}
        </select>
        <ChevronDown size={16} class="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-faint" />
      </div>
      <p class="mt-1.5 text-xs text-muted">Current price <span class="num font-semibold text-fg">{formatPrice(price)}</span></p>
    </div>

    <fieldset>
      <legend class="mb-1.5 block text-sm font-medium">Notify me when the price goes</legend>
      <div class="relative grid grid-cols-2 rounded-xl border border-line bg-surface-2/50 p-1 text-sm font-semibold">
        <span
          class="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-surface shadow-sm transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] dark:bg-surface-3"
          style="transform: translateX({condition === 'above' ? 0 : 100}%)"
          aria-hidden="true"
        ></span>
        {#each conditions as c (c)}
          <label class="relative cursor-pointer rounded-lg py-2 text-center capitalize has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cyan {condition === c ? (c === 'above' ? 'text-gain' : 'text-loss') : 'text-muted'}">
            <input type="radio" name="condition" value={c} bind:group={condition} class="sr-only" />
            {c}
          </label>
        {/each}
      </div>
    </fieldset>

    <div>
      <label for="alert-target" class="mb-1.5 block text-sm font-medium">Target price (USD)</label>
      <div class="relative" bind:this={targetWrap}>
        <span class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-faint">$</span>
        <input
          id="alert-target"
          bind:value={target}
          inputmode="decimal"
          autocomplete="off"
          placeholder={price ? price.toFixed(priceDecimals(price)) : '0.00'}
          class="num h-11 w-full rounded-xl border bg-surface-2/50 pr-3 pl-7 text-sm font-semibold outline-none placeholder:font-normal placeholder:text-faint focus:ring-4 {touched && error
            ? 'border-loss focus:ring-loss/15'
            : 'border-line focus:border-cyan focus:ring-cyan/15'}"
          aria-invalid={touched && !!error}
          aria-describedby="alert-target-msg"
          onblur={() => target && (touched = true)}
        />
      </div>
      <p id="alert-target-msg" class="mt-1.5 min-h-4 text-xs {touched && error ? 'text-loss' : 'text-muted'}">
        {#if touched && error}{error}{:else if value && price}<span class="num">{formatPct(distance)}</span> from the current price{/if}
      </p>
      <div class="mt-2 flex flex-wrap gap-1.5">
        {#each [-10, -5, 5, 10] as pct (pct)}
          <button
            type="button"
            class="num rounded-lg border border-line px-2.5 py-1 text-xs font-semibold transition hover:bg-surface-2 active:scale-95 {pct > 0 ? 'text-gain' : 'text-loss'}"
            onclick={() => preset(pct)}>{pct > 0 ? '+' : '−'}{Math.abs(pct)}%</button
          >
        {/each}
      </div>
    </div>

    <button
      type="submit"
      class="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-on-accent shadow-[0_6px_20px_-8px_var(--accent)] transition hover:brightness-105 active:scale-[0.98]"
    >
      <BellPlus size={16} /> Create alert
    </button>
  </div>
</form>
