<script lang="ts">
  let { value = $bindable(7) }: { value?: number } = $props();

  const ranges = [
    { days: 1, label: '24H' },
    { days: 7, label: '7D' },
    { days: 30, label: '30D' },
    { days: 90, label: '90D' },
    { days: 365, label: '1Y' },
  ];
  const index = $derived(Math.max(0, ranges.findIndex((r) => r.days === value)));
</script>

<div class="relative grid grid-cols-5 rounded-xl bg-surface-2 p-1 text-xs font-semibold" role="tablist" aria-label="Chart range">
  <span
    class="absolute top-1 bottom-1 left-1 w-[calc((100%-8px)/5)] rounded-lg bg-surface shadow-sm transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] dark:bg-surface-3"
    style="transform: translateX({index * 100}%)"
    aria-hidden="true"
  ></span>
  {#each ranges as r (r.days)}
    <button
      type="button"
      role="tab"
      aria-selected={value === r.days}
      class="relative w-11 py-1.5 transition-colors {value === r.days ? 'text-fg' : 'text-muted hover:text-fg'}"
      onclick={() => (value = r.days)}>{r.label}</button
    >
  {/each}
</div>
