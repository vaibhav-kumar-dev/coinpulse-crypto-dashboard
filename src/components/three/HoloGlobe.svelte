<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import GlobeFallback from './GlobeFallback.svelte';
  import { theme } from '../../lib/theme.svelte';
  import { market } from '../../lib/market.svelte';
  import { reducedMotion } from '../../lib/motion';
  import { seedFor } from '../../data/coins';
  import type { HoloScene } from '../../lib/three/holoScene';

  /** Coins that orbit the globe; each one pulses green or red when its price ticks. */
  let { coinIds }: { coinIds: string[] } = $props();

  let canvas: HTMLCanvasElement | undefined = $state();
  let scene = $state.raw<HoloScene | undefined>();
  let ready = $state(false);
  let failed = $state(false);

  onMount(() => {
    let disposed = false;
    const ids = untrack(() => coinIds);
    import('../../lib/three/holoScene')
      .then(async ({ createHoloScene, artFor }) => {
        if (disposed || !canvas) return;
        const coins = ids.map((id) => {
          const seed = seedFor(id);
          return artFor(id, seed?.symbol ?? id.slice(0, 3), seed?.color ?? '#9aa39f');
        });
        const s = await createHoloScene({ canvas, dark: theme.isDark, reducedMotion, coins, onReady: () => (ready = true) });
        if (disposed) s.dispose();
        else scene = s;
      })
      .catch(() => (failed = true));
    return () => {
      disposed = true;
      scene?.dispose();
    };
  });

  $effect(() => {
    scene?.setTheme(theme.isDark);
  });

  // Price ticks → coin pulses.
  const prev = new Map<string, number>();
  $effect(() => {
    const prices = coinIds.map((id) => market.byId.get(id)?.current_price);
    const s = scene;
    untrack(() => {
      prices.forEach((p, i) => {
        if (p === undefined) return;
        const before = prev.get(coinIds[i]);
        if (s && before !== undefined && p !== before) s.pulse(i, p > before);
        prev.set(coinIds[i], p);
      });
    });
  });

  // A short staggered intro pulse that follows each coin's 24h direction.
  $effect(() => {
    if (!ready || !scene) return;
    const s = scene;
    const timers = untrack(() =>
      coinIds.map((id, i) => setTimeout(() => s.pulse(i, (market.byId.get(id)?.price_change_percentage_24h ?? 0) >= 0), 250 + i * 420)),
    );
    return () => timers.forEach(clearTimeout);
  });
</script>

<div class="relative h-full w-full">
  <span class="sr-only">Animated 3D globe with transaction arcs and orbiting coins that pulse when prices move.</span>
  {#if !ready}
    <div class="absolute inset-0 grid place-items-center p-6 opacity-60">
      <div class="aspect-square h-full max-h-full max-w-full">
        <GlobeFallback animated={!failed} />
      </div>
    </div>
  {/if}
  {#if !failed}
    <canvas
      bind:this={canvas}
      class="absolute inset-0 h-full w-full transition-opacity duration-700 {ready ? 'opacity-100' : 'opacity-0'}"
      aria-hidden="true"
    ></canvas>
  {/if}
</div>
