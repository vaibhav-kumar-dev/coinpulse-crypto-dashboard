<script lang="ts">
  import { coinColor } from '../data/coins';

  let { id, symbol, image, size = 36 }: { id: string; symbol: string; image?: string; size?: number } = $props();

  let failed = $state(false);
  const color = $derived(coinColor(id));
  const label = $derived(symbol.slice(0, size < 30 ? 1 : 4).toUpperCase());
</script>

<span
  class="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold tracking-tight"
  style="width:{size}px;height:{size}px;font-size:{Math.max(8, Math.round(size * (label.length > 3 ? 0.25 : label.length > 2 ? 0.29 : label.length > 1 ? 0.36 : 0.46)))}px;color:{color};background:color-mix(in oklab, {color} 16%, transparent);box-shadow:inset 0 0 0 1px color-mix(in oklab, {color} 35%, transparent)"
  aria-hidden="true"
>
  {label}
  {#if image && !failed}
    <img src={image} alt="" class="absolute inset-0 h-full w-full bg-surface object-cover" loading="lazy" onerror={() => (failed = true)} />
  {/if}
</span>
