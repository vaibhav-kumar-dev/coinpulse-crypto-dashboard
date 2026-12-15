<script lang="ts">
  let {
    data,
    positive,
    width = 120,
    height = 36,
    maxPoints = 64,
    fill = true,
    class: cls = '',
  }: { data: number[]; positive?: boolean; width?: number; height?: number; maxPoints?: number; fill?: boolean; class?: string } = $props();

  const gid = $props.id();

  const pts = $derived.by(() => {
    if (data.length <= maxPoints) return data;
    const stride = (data.length - 1) / (maxPoints - 1);
    return Array.from({ length: maxPoints }, (_, i) => data[Math.round(i * stride)]);
  });

  const up = $derived(positive ?? (pts.length > 1 ? pts[pts.length - 1] >= pts[0] : true));

  const path = $derived.by(() => {
    if (pts.length < 2) return { line: '', area: '' };
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    // A minimum span (1% of price) keeps stablecoins flat instead of exaggerating tiny moves.
    const mid = (max + min) / 2;
    const span = Math.max(max - min, Math.abs(mid) * 0.01) || 1;
    const lo = mid - span / 2;
    const pad = 2;
    const coords = pts.map((p, i) => [(i / (pts.length - 1)) * width, pad + (1 - (p - lo) / span) * (height - pad * 2)]);
    const line = coords.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
    return { line, area: `${line}L${width},${height}L0,${height}Z` };
  });
</script>

<svg viewBox="0 0 {width} {height}" {width} {height} class="reveal block overflow-visible {cls}" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="spark-{gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" style="stop-color: var({up ? '--gain' : '--loss'}); stop-opacity: 0.28" />
      <stop offset="1" style="stop-color: var({up ? '--gain' : '--loss'}); stop-opacity: 0" />
    </linearGradient>
  </defs>
  {#if fill}<path d={path.area} fill="url(#spark-{gid})" />{/if}
  <path d={path.line} fill="none" style="stroke: var({up ? '--gain' : '--loss'})" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
</svg>
