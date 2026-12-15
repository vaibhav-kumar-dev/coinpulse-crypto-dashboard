<script lang="ts">
  import { ArrowUpRight, ArrowDownRight } from '@lucide/svelte';
  import { formatPct } from '../lib/format';

  let { value, size = 'sm', soft = true }: { value: number; size?: 'xs' | 'sm' | 'md'; soft?: boolean } = $props();

  const up = $derived(value >= 0);
  const sizes = { xs: 'text-[11px] px-1.5 py-0.5 gap-0.5', sm: 'text-xs px-2 py-0.5 gap-0.5', md: 'text-sm px-2.5 py-1 gap-1' };
  const icon = { xs: 12, sm: 13, md: 15 };
</script>

<span
  class="num inline-flex items-center rounded-full font-semibold whitespace-nowrap {sizes[size]} {up ? 'text-gain' : 'text-loss'} {soft
    ? up
      ? 'bg-gain-soft'
      : 'bg-loss-soft'
    : ''}"
>
  {#if up}<ArrowUpRight size={icon[size]} strokeWidth={2.5} />{:else}<ArrowDownRight size={icon[size]} strokeWidth={2.5} />{/if}
  {formatPct(value, false)}
  <span class="sr-only">{up ? 'up' : 'down'}</span>
</span>
