<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import CoinIcon from '../CoinIcon.svelte';
  import { theme } from '../../lib/theme.svelte';
  import { market } from '../../lib/market.svelte';
  import { reducedMotion } from '../../lib/motion';
  import { coinColor } from '../../data/coins';
  import type { MiniCoinScene } from '../../lib/three/miniCoin';

  /** Small spinning 3D coin (drawer header). Falls back to the flat coin icon without WebGL. */
  let { id, symbol, image, size = 48 }: { id: string; symbol: string; image?: string; size?: number } = $props();

  let canvas: HTMLCanvasElement | undefined = $state();
  let scene = $state.raw<MiniCoinScene | undefined>();
  let ready = $state(false);
  let failed = $state(false);

  onMount(() => {
    let disposed = false;
    const [cid, sym] = untrack(() => [id, symbol]);
    import('../../lib/three/miniCoin')
      .then(async ({ createMiniCoin, artFor }) => {
        if (disposed || !canvas) return;
        const s = await createMiniCoin(canvas, artFor(cid, sym, coinColor(cid)), theme.isDark, reducedMotion, () => (ready = true));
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

  let prev: number | undefined;
  $effect(() => {
    const p = market.byId.get(id)?.current_price;
    const s = scene;
    untrack(() => {
      if (p === undefined) return;
      if (s && prev !== undefined && p !== prev) s.pulse(p > prev);
      prev = p;
    });
  });
</script>

<span class="relative inline-block shrink-0" style="width:{size}px;height:{size}px">
  {#if !ready}
    <span class="absolute inset-0 grid place-items-center"><CoinIcon {id} {symbol} {image} size={Math.round(size * 0.82)} /></span>
  {/if}
  {#if !failed}
    <canvas bind:this={canvas} class="absolute inset-0 h-full w-full transition-opacity duration-500 {ready ? 'opacity-100' : 'opacity-0'}" aria-hidden="true"></canvas>
  {/if}
</span>
