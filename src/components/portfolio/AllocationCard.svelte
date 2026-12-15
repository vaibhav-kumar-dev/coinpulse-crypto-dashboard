<script lang="ts">
  import { Tween } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import { ChartPie } from '@lucide/svelte';
  import { coinColor } from '../../data/coins';
  import { formatUsd, formatCompactUsd } from '../../lib/format';
  import { dur } from '../../lib/motion';
  import type { Position } from '../../lib/stats';

  let { positions, total }: { positions: Position[]; total: number } = $props();

  interface Slice {
    key: string;
    label: string;
    name: string;
    pct: number;
    value: number;
    color: string;
  }

  const slices = $derived.by((): Slice[] => {
    const top = positions.slice(0, 5).map((p) => ({
      key: p.coin.id,
      label: p.coin.symbol.toUpperCase(),
      name: p.coin.name,
      pct: p.allocation,
      value: p.value,
      color: coinColor(p.coin.id),
    }));
    const rest = positions.slice(5);
    if (rest.length) {
      top.push({
        key: 'other',
        label: 'Other',
        name: `${rest.length} more coins`,
        pct: rest.reduce((s, p) => s + p.allocation, 0),
        value: rest.reduce((s, p) => s + p.value, 0),
        color: 'var(--faint)',
      });
    }
    return top;
  });

  const R = 76;
  const C = 2 * Math.PI * R;
  const GAP = 3;
  const progress = new Tween(0, { duration: dur(1100), easing: cubicOut });
  $effect(() => {
    progress.target = slices.length ? 1 : 0;
  });

  const arcs = $derived.by(() => {
    let acc = 0;
    return slices.map((s) => {
      const len = Math.max(0, (s.pct / 100) * C - GAP);
      const arc = { ...s, len: len * progress.current, offset: -acc * progress.current };
      acc += (s.pct / 100) * C;
      return arc;
    });
  });

  let active = $state<string | null>(null);
  const focus = $derived(slices.find((s) => s.key === active) ?? null);
</script>

<section class="card flex h-full flex-col p-5 sm:p-6" aria-labelledby="alloc-title">
  <div class="flex items-center justify-between">
    <h2 id="alloc-title" class="flex items-center gap-2 font-semibold tracking-tight"><ChartPie size={17} class="text-muted" /> Allocation</h2>
    <span class="text-xs text-faint">{positions.length} assets</span>
  </div>

  <div class="relative mx-auto my-5 h-[196px] w-[196px]">
    <svg viewBox="0 0 200 200" class="h-full w-full -rotate-90" role="img" aria-label="Portfolio allocation by coin">
      <circle cx="100" cy="100" r={R} fill="none" style="stroke: var(--surface-2)" stroke-width="22" />
      {#each arcs as a (a.key)}
        <circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          style="stroke: {a.color}; transition: stroke-width .25s ease, opacity .25s ease"
          stroke-width={active === a.key ? 28 : 22}
          stroke-dasharray="{a.len} {C}"
          stroke-dashoffset={a.offset}
          opacity={active && active !== a.key ? 0.35 : 1}
          role="presentation"
          onpointerenter={() => (active = a.key)}
          onpointerleave={() => (active = null)}
        />
      {/each}
    </svg>
    <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
      {#if focus}
        <span class="text-xs font-semibold text-muted">{focus.label}</span>
        <span class="num text-2xl font-bold tracking-tight">{focus.pct.toFixed(1)}%</span>
        <span class="num text-xs text-faint">{formatUsd(focus.value)}</span>
      {:else}
        <span class="text-xs font-semibold text-muted">Total</span>
        <span class="num text-2xl font-bold tracking-tight">{formatCompactUsd(total)}</span>
        <span class="text-xs text-faint">{positions.length} positions</span>
      {/if}
    </div>
  </div>

  <ul class="mt-auto space-y-1">
    {#each slices as s (s.key)}
      <li>
        <button
          type="button"
          class="group w-full rounded-xl px-2 py-1.5 text-left transition hover:bg-surface-2 {active === s.key ? 'bg-surface-2' : ''}"
          onpointerenter={() => (active = s.key)}
          onpointerleave={() => (active = null)}
          onfocus={() => (active = s.key)}
          onblur={() => (active = null)}
          aria-label="{s.name}: {s.pct.toFixed(1)}% of portfolio, {formatUsd(s.value)}"
        >
          <span class="flex items-center gap-2 text-sm">
            <span class="h-2.5 w-2.5 shrink-0 rounded-full" style="background:{s.color}"></span>
            <span class="font-semibold">{s.label}</span>
            <span class="truncate text-muted">{s.name}</span>
            <span class="num ml-auto font-semibold">{s.pct.toFixed(1)}%</span>
          </span>
          <span class="mt-1.5 block h-1 overflow-hidden rounded-full bg-surface-3">
            <span
              class="block h-full rounded-full"
              style="width:{s.pct * progress.current}%;background:{s.color}"
            ></span>
          </span>
        </button>
      </li>
    {/each}
  </ul>
</section>
