<script lang="ts">
  import { Check, Search, Trash2 } from '@lucide/svelte';
  import Modal from './Modal.svelte';
  import CoinIcon from './CoinIcon.svelte';
  import AnimatedNumber from './AnimatedNumber.svelte';
  import { market } from '../lib/market.svelte';
  import { portfolio } from '../lib/portfolio.svelte';
  import { toasts } from '../lib/toast.svelte';
  import { ui } from '../lib/ui.svelte';
  import { formatUsd, formatSignedUsd, formatPrice, priceDecimals } from '../lib/format';
  import { shake } from '../lib/motion';

  const editing = ui.holdingModal.holdingId ? portfolio.holdings.find((h) => h.id === ui.holdingModal.holdingId) : undefined;

  let coinId = $state<string>(editing?.coinId ?? ui.holdingModal.coinId ?? '');
  let query = $state('');
  let quantity = $state(editing ? String(editing.quantity) : '');
  const preset = ui.holdingModal.coinId ? market.byId.get(ui.holdingModal.coinId) : undefined;
  let buyPrice = $state(editing ? String(editing.buyPrice) : preset ? preset.current_price.toFixed(priceDecimals(preset.current_price)) : '');
  let touched = $state({ coin: false, quantity: false, buyPrice: false });
  let form: HTMLFormElement | undefined = $state();

  const coin = $derived(coinId ? market.byId.get(coinId) : undefined);
  const existing = $derived(!editing && coinId ? portfolio.holdingFor(coinId) : undefined);

  const options = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return market.coins.filter((c) => !q || c.name.toLowerCase().includes(q) || c.symbol.includes(q));
  });

  const parse = (v: string) => Number(v.replace(/[,\s$]/g, ''));
  const qty = $derived(parse(quantity));
  const price = $derived(parse(buyPrice));

  const errors = $derived({
    coin: coin ? '' : 'Choose a coin.',
    quantity: !quantity.trim()
      ? 'Enter how many coins you hold.'
      : !Number.isFinite(qty) || qty <= 0
        ? 'Quantity must be a number greater than 0.'
        : qty > 1e15
          ? 'That quantity looks too large.'
          : '',
    buyPrice: !buyPrice.trim()
      ? 'Enter the average price you paid.'
      : !Number.isFinite(price) || price <= 0
        ? 'Buy price must be a number greater than 0.'
        : price > 1e7
          ? 'That price looks too high.'
          : '',
  });
  const valid = $derived(!errors.coin && !errors.quantity && !errors.buyPrice);

  const preview = $derived.by(() => {
    if (!coin || !(qty > 0) || !(price > 0)) return null;
    const cost = qty * price;
    const value = qty * coin.current_price;
    return { cost, value, pnl: value - cost };
  });

  function submit(e: SubmitEvent) {
    e.preventDefault();
    touched = { coin: true, quantity: true, buyPrice: true };
    if (!valid || !coin) {
      shake(form);
      return;
    }
    if (editing) {
      portfolio.updateHolding(editing.id, qty, price);
      toasts.push({ kind: 'success', title: `${coin.name} updated`, body: 'Your position has been saved.' });
    } else {
      const merged = portfolio.addHolding(coin.id, qty, price);
      toasts.push({
        kind: 'success',
        title: merged ? `Added to your ${coin.symbol.toUpperCase()} position` : `${coin.name} added`,
        body: merged ? 'Quantity combined and average buy price updated.' : 'Your portfolio has been updated.',
      });
    }
    ui.closeHolding();
  }

  function remove() {
    if (!editing || !coin) return;
    const removed = portfolio.removeHolding(editing.id);
    ui.closeHolding();
    if (removed) {
      toasts.push({ kind: 'info', title: `${coin.name} removed`, action: { label: 'Undo', run: () => portfolio.restoreHolding(removed) } }, 6000);
    }
  }

  const inputCls = (bad: boolean) =>
    `num h-11 w-full rounded-xl border bg-surface-2/50 px-3 text-sm font-semibold outline-none placeholder:font-normal placeholder:text-faint focus:ring-4 ${
      bad ? 'border-loss focus:ring-loss/15' : 'border-line focus:border-cyan focus:ring-cyan/15'
    }`;
</script>

<Modal
  title={editing ? `Edit ${coin?.name ?? ''} holding` : 'Add holding'}
  description={editing ? 'Update the quantity or average buy price.' : 'Track a coin you own. Values update with live prices.'}
  onclose={() => ui.closeHolding()}
>
  <form class="space-y-4" bind:this={form} onsubmit={submit} novalidate>
    {#if editing && coin}
      <div class="flex items-center gap-3 rounded-2xl border border-line bg-surface-2/50 p-3">
        <CoinIcon id={coin.id} symbol={coin.symbol} image={coin.image} size={36} />
        <div class="flex-1">
          <p class="font-semibold">{coin.name}</p>
          <p class="num text-xs text-muted">Current price {formatPrice(coin.current_price)}</p>
        </div>
      </div>
    {:else}
      <fieldset>
        <legend class="mb-1.5 text-sm font-medium">Coin</legend>
        <div class="relative">
          <Search size={16} class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-faint" />
          <input
            type="search"
            bind:value={query}
            placeholder="Search 20 coins"
            aria-label="Search coins"
            data-autofocus={!coinId ? true : undefined}
            class="h-10 w-full rounded-xl border border-line bg-surface-2/50 pr-3 pl-9 text-sm outline-none placeholder:text-faint focus:border-cyan focus:ring-4 focus:ring-cyan/15"
          />
        </div>
        <div class="no-scrollbar mt-2 grid max-h-44 grid-cols-2 gap-1.5 overflow-y-auto rounded-xl sm:grid-cols-3" role="radiogroup" aria-label="Coin">
          {#each options as c (c.id)}
            <button
              type="button"
              role="radio"
              aria-checked={coinId === c.id}
              class="flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-sm transition active:scale-[0.97] {coinId === c.id
                ? 'border-accent-ink/60 bg-accent/15'
                : 'border-line hover:bg-surface-2'}"
              onclick={() => {
                coinId = c.id;
                buyPrice = c.current_price.toFixed(priceDecimals(c.current_price));
                touched.coin = true;
              }}
            >
              <CoinIcon id={c.id} symbol={c.symbol} image={c.image} size={22} />
              <span class="min-w-0 flex-1 truncate font-semibold uppercase">{c.symbol}</span>
              {#if coinId === c.id}<Check size={14} class="shrink-0 text-accent-ink" />{/if}
            </button>
          {:else}
            <p class="col-span-full py-3 text-center text-sm text-muted">No coins match “{query}”.</p>
          {/each}
        </div>
        {#if touched.coin && errors.coin}<p class="mt-1.5 text-xs text-loss">{errors.coin}</p>{/if}
        {#if existing && coin}
          <p class="mt-1.5 text-xs text-muted">You already hold {coin.symbol.toUpperCase()}. This will be added to that position.</p>
        {/if}
      </fieldset>
    {/if}

    <div class="grid gap-4 sm:grid-cols-2">
      <div>
        <label for="hm-qty" class="mb-1.5 block text-sm font-medium">Quantity</label>
        <input
          id="hm-qty"
          bind:value={quantity}
          inputmode="decimal"
          autocomplete="off"
          placeholder="0.00"
          data-autofocus={editing || coinId ? true : undefined}
          class={inputCls(touched.quantity && !!errors.quantity)}
          aria-invalid={touched.quantity && !!errors.quantity}
          aria-describedby="hm-qty-msg"
          onblur={() => (touched.quantity = !!quantity)}
        />
        <p id="hm-qty-msg" class="mt-1.5 min-h-4 text-xs text-loss">{touched.quantity ? errors.quantity : ''}</p>
      </div>
      <div>
        <div class="mb-1.5 flex items-center justify-between">
          <label for="hm-price" class="text-sm font-medium">Avg buy price</label>
          {#if coin}
            <button type="button" class="text-xs font-semibold text-accent-ink hover:underline" onclick={() => (buyPrice = coin.current_price.toFixed(priceDecimals(coin.current_price)))}>
              Use current
            </button>
          {/if}
        </div>
        <div class="relative">
          <span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-faint">$</span>
          <input
            id="hm-price"
            bind:value={buyPrice}
            inputmode="decimal"
            autocomplete="off"
            placeholder="0.00"
            class="{inputCls(touched.buyPrice && !!errors.buyPrice)} pl-6"
            aria-invalid={touched.buyPrice && !!errors.buyPrice}
            aria-describedby="hm-price-msg"
            onblur={() => (touched.buyPrice = !!buyPrice)}
          />
        </div>
        <p id="hm-price-msg" class="mt-1.5 min-h-4 text-xs text-loss">{touched.buyPrice ? errors.buyPrice : ''}</p>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-2 rounded-2xl border border-line bg-surface-2/50 p-3 text-center" aria-live="polite">
      <div>
        <p class="text-[11px] text-muted">Cost basis</p>
        <AnimatedNumber value={preview?.cost ?? 0} format={formatUsd} duration={400} class="text-sm font-semibold" />
      </div>
      <div>
        <p class="text-[11px] text-muted">Value now</p>
        <AnimatedNumber value={preview?.value ?? 0} format={formatUsd} duration={400} class="text-sm font-semibold" />
      </div>
      <div>
        <p class="text-[11px] text-muted">P&amp;L</p>
        <AnimatedNumber
          value={preview?.pnl ?? 0}
          format={formatSignedUsd}
          duration={400}
          class="text-sm font-semibold {(preview?.pnl ?? 0) >= 0 ? 'text-gain' : 'text-loss'}"
        />
      </div>
    </div>

    <div class="flex items-center gap-2 pt-1">
      {#if editing}
        <button type="button" class="inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-loss transition hover:bg-loss-soft" onclick={remove}>
          <Trash2 size={16} /> Delete
        </button>
      {/if}
      <button type="button" class="ml-auto h-11 rounded-xl border border-line px-4 text-sm font-semibold transition hover:bg-surface-2" onclick={() => ui.closeHolding()}>Cancel</button>
      <button type="submit" class="h-11 rounded-xl bg-accent px-5 text-sm font-semibold text-on-accent shadow-[0_6px_20px_-8px_var(--accent)] transition hover:brightness-105 active:scale-[0.97]">
        {editing ? 'Save changes' : 'Add holding'}
      </button>
    </div>
  </form>
</Modal>
