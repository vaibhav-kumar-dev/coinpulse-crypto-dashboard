<script lang="ts">
  let { variant = 'dashboard' }: { variant?: 'dashboard' | 'table' } = $props();
</script>

<div class="space-y-4" aria-busy="true" aria-label="Loading market data">
  {#if variant === 'dashboard'}
    <div class="grid gap-4 lg:grid-cols-12">
      <div class="card space-y-4 p-6 lg:col-span-8">
        <div class="skeleton h-4 w-32"></div>
        <div class="skeleton h-12 w-64"></div>
        <div class="skeleton h-5 w-40"></div>
        <div class="skeleton h-36 w-full"></div>
      </div>
      <div class="card flex flex-col items-center gap-4 p-6 lg:col-span-4">
        <div class="skeleton h-4 w-24 self-start"></div>
        <div class="skeleton h-44 w-44 rounded-full"></div>
        <div class="skeleton h-4 w-full"></div>
        <div class="skeleton h-4 w-full"></div>
      </div>
    </div>
  {/if}
  <div class="card space-y-3 p-6">
    <div class="skeleton h-4 w-28"></div>
    {#each Array(6) as _, i (i)}
      <div class="flex items-center gap-3">
        <div class="skeleton h-9 w-9 rounded-full"></div>
        <div class="flex-1 space-y-2">
          <div class="skeleton h-3.5 w-1/3"></div>
          <div class="skeleton h-3 w-1/5"></div>
        </div>
        <div class="skeleton h-8 w-24"></div>
      </div>
    {/each}
  </div>
</div>
