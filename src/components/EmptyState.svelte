<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Bell } from '@lucide/svelte';

  let { icon: Icon, title, body, children }: { icon: typeof Bell; title: string; body: string; children?: Snippet } = $props();
</script>

<div class="flex flex-col items-center px-6 py-12 text-center">
  <span class="relative mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-line bg-surface-2 text-muted">
    <span class="absolute inset-0 rounded-2xl bg-accent/10 blur-xl" aria-hidden="true"></span>
    <Icon size={24} />
  </span>
  <p class="font-semibold">{title}</p>
  <p class="mt-1 max-w-xs text-sm text-muted">{body}</p>
  {#if children}<div class="mt-5 flex flex-wrap justify-center gap-2">{@render children()}</div>{/if}
</div>
