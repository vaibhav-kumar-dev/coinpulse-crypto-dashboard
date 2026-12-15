<script lang="ts">
  import { onMount } from 'svelte';
  import { createChart, AreaSeries, ColorType, CrosshairMode, LineStyle, type IChartApi, type ISeriesApi, type UTCTimestamp } from 'lightweight-charts';
  import { theme } from '../../lib/theme.svelte';
  import { formatPrice, priceDecimals } from '../../lib/format';
  import { reducedMotion } from '../../lib/motion';
  import type { PricePoint } from '../../lib/types';

  let { points, livePrice, days }: { points: PricePoint[]; livePrice: number; days: number } = $props();

  let el: HTMLDivElement | undefined = $state();
  let chart: IChartApi | undefined;
  let series: ISeriesApi<'Area'> | undefined;

  const palette = $derived(
    theme.isDark
      ? { text: '#93a79c', grid: 'rgba(190,255,120,0.06)', cross: 'rgba(200,255,61,0.35)', gain: '#42f5a1', loss: '#ff4f72', label: '#161e1a' }
      : { text: '#4c5146', grid: 'rgba(26,28,20,0.07)', cross: 'rgba(26,28,20,0.35)', gain: '#0b7f48', loss: '#cf2340', label: '#12140f' },
  );

  const up = $derived(points.length > 1 && points[points.length - 1][1] >= points[0][1]);

  const data = $derived.by(() => {
    const seen = new Set<number>();
    const out: { time: UTCTimestamp; value: number }[] = [];
    for (const [t, v] of points) {
      const s = Math.floor(t / 1000);
      if (seen.has(s)) continue;
      seen.add(s);
      out.push({ time: s as UTCTimestamp, value: v });
    }
    return out.sort((a, b) => a.time - b.time);
  });

  onMount(() => {
    if (!el) return;
    chart = createChart(el, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: palette.text, fontFamily: '"JetBrains Mono Variable", ui-monospace, monospace', fontSize: 11 },
      grid: { vertLines: { visible: false }, horzLines: { color: palette.grid } },
      rightPriceScale: { borderVisible: false, scaleMargins: { top: 0.12, bottom: 0.08 } },
      timeScale: { borderVisible: false, timeVisible: true, secondsVisible: false, fixLeftEdge: true, fixRightEdge: true },
      crosshair: { mode: CrosshairMode.Magnet, vertLine: { color: palette.cross, style: LineStyle.Dashed, labelBackgroundColor: palette.label }, horzLine: { color: palette.cross, style: LineStyle.Dashed, labelBackgroundColor: palette.label } },
      handleScroll: false,
      handleScale: false,
      localization: { priceFormatter: (p: number) => formatPrice(p) },
    });
    series = chart.addSeries(AreaSeries, { lineWidth: 2, priceLineVisible: false, lastValueVisible: true, crosshairMarkerRadius: 4 });
    return () => {
      chart?.remove();
      chart = undefined;
      series = undefined;
    };
  });

  // Colours follow the theme and the range direction.
  $effect(() => {
    if (!chart || !series) return;
    const color = up ? palette.gain : palette.loss;
    chart.applyOptions({
      layout: { textColor: palette.text },
      grid: { horzLines: { color: palette.grid } },
      crosshair: { vertLine: { color: palette.cross, labelBackgroundColor: palette.label }, horzLine: { color: palette.cross, labelBackgroundColor: palette.label } },
    });
    series.applyOptions({ lineColor: color, topColor: color + '55', bottomColor: color + '00' });
  });

  // New data: set it and play a left-to-right reveal.
  $effect(() => {
    if (!chart || !series || !el) return;
    const d = data;
    const last = d[d.length - 1]?.value ?? 1;
    series.applyOptions({ priceFormat: { type: 'price', precision: priceDecimals(last), minMove: 1 / 10 ** priceDecimals(last) } });
    series.setData(d);
    chart.timeScale().applyOptions({ timeVisible: days <= 7 });
    chart.timeScale().fitContent();
    if (!reducedMotion) {
      el.animate([{ clipPath: 'inset(0 100% 0 0)', opacity: 0.4 }, { clipPath: 'inset(0 0 0 0)', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
  });

  // Live ticks update the last point without redrawing the series.
  $effect(() => {
    const p = livePrice;
    const lastTime = data[data.length - 1]?.time;
    if (!series || lastTime === undefined || !Number.isFinite(p)) return;
    series.update({ time: lastTime, value: p });
  });
</script>

<div bind:this={el} class="h-full w-full" role="img" aria-label="Price chart for the last {days === 1 ? '24 hours' : `${days} days`}"></div>
