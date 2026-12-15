<script lang="ts">
  import { Star } from '@lucide/svelte';
  import { portfolio } from '../lib/portfolio.svelte';

  let { coinId, name, size = 18 }: { coinId: string; name: string; size?: number } = $props();

  const on = $derived(portfolio.watchlist.includes(coinId));
  let bump = $state(0);
</script>

<button
  type="button"
  class="grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors hover:bg-surface-2 active:scale-90 {on ? 'text-warn' : 'text-faint hover:text-muted'}"
  aria-pressed={on}
  aria-label={on ? `Remove ${name} from watchlist` : `Add ${name} to watchlist`}
  onclick={(e) => {
    e.stopPropagation();
    portfolio.toggleWatch(coinId);
    bump++;
  }}
>
  {#key bump}
    <span class={bump ? 'pop inline-flex' : 'inline-flex'}>
      <Star {size} strokeWidth={2} fill={on ? 'currentColor' : 'none'} />
    </span>
  {/key}
</button>
