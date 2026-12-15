<script lang="ts">
  /** Static globe illustration: shown while the 3D chunk loads, and if WebGL is unavailable. */
  let { animated = false }: { animated?: boolean } = $props();

  const dots: { x: number; y: number; r: number }[] = [];
  for (let lat = -75; lat <= 75; lat += 12) {
    const ring = Math.cos((lat * Math.PI) / 180);
    const n = Math.max(4, Math.round(26 * ring));
    for (let i = 0; i < n; i++) {
      const lon = (i / n) * Math.PI * 2;
      const z = Math.cos(lon) * ring;
      if (z < -0.1) continue;
      dots.push({ x: 200 + Math.sin(lon) * ring * 120, y: 200 - Math.sin((lat * Math.PI) / 180) * 120, r: 1 + Math.max(0, z) * 1.4 });
    }
  }
</script>

<svg viewBox="0 0 400 400" class="h-full w-full {animated ? 'breathe' : ''}" aria-hidden="true">
  <defs>
    <radialGradient id="gf-glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0.55" style="stop-color: var(--cyan); stop-opacity: 0" />
      <stop offset="0.62" style="stop-color: var(--cyan); stop-opacity: 0.35" />
      <stop offset="1" style="stop-color: var(--cyan); stop-opacity: 0" />
    </radialGradient>
  </defs>
  <circle cx="200" cy="200" r="195" fill="url(#gf-glow)" />
  {#each dots as d, i (i)}
    <circle cx={d.x} cy={d.y} r={d.r} style="fill: {i % 3 ? 'var(--cyan)' : 'var(--accent-ink)'}" opacity="0.75" />
  {/each}
  <ellipse cx="200" cy="200" rx="178" ry="58" fill="none" style="stroke: var(--line-strong)" stroke-dasharray="4 5" transform="rotate(-12 200 200)" />
  <ellipse cx="200" cy="200" rx="190" ry="44" fill="none" style="stroke: var(--line-strong)" stroke-dasharray="4 5" transform="rotate(14 200 200)" />
  <circle cx="44" cy="226" r="16" style="fill: #f2b33d" opacity="0.9" />
  <circle cx="356" cy="160" r="14" style="fill: #aab4f5" opacity="0.9" />
</svg>
