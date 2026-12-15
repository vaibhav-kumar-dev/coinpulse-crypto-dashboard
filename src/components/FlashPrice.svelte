<script lang="ts">
  import { formatPrice } from '../lib/format';

  let { value, format = formatPrice, class: cls = '' }: { value: number; format?: (n: number) => string; class?: string } = $props();

  let prev: number | undefined;
  let counter = 0;
  let flash = $state<{ dir: 'up' | 'down'; key: number } | null>(null);

  $effect(() => {
    const v = value;
    if (prev !== undefined && v !== prev) flash = { dir: v > prev ? 'up' : 'down', key: ++counter };
    prev = v;
  });
</script>

{#key flash?.key}
  <span class="num -mx-1 inline-block px-1 {flash ? `flash-${flash.dir}` : ''} {cls}">{format(value)}</span>
{/key}
