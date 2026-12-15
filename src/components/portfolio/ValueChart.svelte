<script lang="ts">
  import { formatUsd } from '../../lib/format';

  let { data, endTime, stepMs = 3_600_000, height = 160 }: { data: number[]; endTime: number; stepMs?: number; height?: number } = $props();

  const W = 600;
  const gid = $props.id();
  let hover = $state<number | null>(null);
  let svg: SVGSVGElement | undefined = $state();

  const geo = $derived.by(() => {
    if (data.length < 2) return null;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const span = max - min || 1;
    const pts = data.map((v, i) => [(i / (data.length - 1)) * W, 8 + (1 - (v - min) / span) * (height - 16)] as const);
    const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
    return { pts, line, area: `${line}L${W},${height}L0,${height}Z` };
  });

  const up = $derived(data.length > 1 && data[data.length - 1] >= data[0]);

  function move(e: PointerEvent) {
    if (!svg || !geo) return;
    const r = svg.getBoundingClientRect();
    const x = Math.min(Math.max(0, e.clientX - r.left), r.width);
    hover = Math.round((x / r.width) * (data.length - 1));
  }

  const hoverInfo = $derived.by(() => {
    if (hover === null || !geo) return null;
    const [x, y] = geo.pts[hover];
    const t = endTime - (data.length - 1 - hover) * stepMs;
    const label = new Date(t).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' });
    return { x, y, value: data[hover], label, pct: (x / W) * 100 };
  });
</script>

{#if geo}
  <div class="relative">
    <svg
      bind:this={svg}
      viewBox="0 0 {W} {height}"
      preserveAspectRatio="none"
      class="reveal block h-[var(--h)] w-full touch-pan-y"
      style="--h:{height}px"
      role="img"
      aria-label="Portfolio value over the last 7 days, from {formatUsd(data[0])} to {formatUsd(data[data.length - 1])}"
      onpointermove={move}
      onpointerleave={() => (hover = null)}
    >
      <defs>
        <linearGradient id="vc-{gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style="stop-color: var({up ? '--accent' : '--loss'}); stop-opacity: 0.32" />
          <stop offset="1" style="stop-color: var({up ? '--accent' : '--loss'}); stop-opacity: 0" />
        </linearGradient>
        <linearGradient id="vl-{gid}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style="stop-color: var({up ? '--cyan' : '--loss'})" />
          <stop offset="1" style="stop-color: var({up ? '--accent-ink' : '--loss'})" />
        </linearGradient>
      </defs>
      <path d={geo.area} fill="url(#vc-{gid})" />
      <path d={geo.line} fill="none" stroke="url(#vl-{gid})" stroke-width="2.2" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
      {#if hoverInfo}
        <line x1={hoverInfo.x} x2={hoverInfo.x} y1="0" y2={height} style="stroke: var(--line-strong)" stroke-dasharray="3 3" vector-effect="non-scaling-stroke" />
      {/if}
    </svg>
    {#if hoverInfo}
      <span
        class="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-fg"
        style="left:{hoverInfo.pct}%;top:{hoverInfo.y}px"
      ></span>
      <div
        class="pointer-events-none absolute -top-2 -translate-x-1/2 -translate-y-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs whitespace-nowrap shadow-lg"
        style="left:clamp(60px, {hoverInfo.pct}%, calc(100% - 60px))"
      >
        <span class="num block font-semibold">{formatUsd(hoverInfo.value)}</span>
        <span class="text-faint">{hoverInfo.label}</span>
      </div>
    {/if}
  </div>
{/if}
