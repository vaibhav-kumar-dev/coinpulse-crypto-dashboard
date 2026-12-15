<script lang="ts">
  import { fly, fade } from 'svelte/transition';
  import { flip } from 'svelte/animate';
  import { CircleCheck, Info, CircleAlert, BellRing, X } from '@lucide/svelte';
  import { toasts } from '../lib/toast.svelte';
  import { dur } from '../lib/motion';

  const icons = { success: CircleCheck, info: Info, error: CircleAlert, alert: BellRing };
  const tones = { success: 'text-gain', info: 'text-cyan', error: 'text-loss', alert: 'text-warn' };
</script>

<div
  class="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 md:right-6 md:bottom-6 md:left-auto md:items-end md:px-0"
  role="status"
  aria-live="polite"
>
  {#each toasts.items as t (t.id)}
    {@const Icon = icons[t.kind]}
    <div
      class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-line bg-surface/95 p-3.5 pr-2.5 shadow-2xl backdrop-blur-xl"
      animate:flip={{ duration: dur(250) }}
      in:fly={{ y: 24, duration: dur(320) }}
      out:fade={{ duration: dur(180) }}
    >
      <span class="mt-0.5 {tones[t.kind]} {t.kind === 'alert' ? 'ring' : ''}"><Icon size={18} /></span>
      <div class="min-w-0 flex-1">
        <p class="text-sm font-semibold">{t.title}</p>
        {#if t.body}<p class="mt-0.5 text-[13px] text-muted">{t.body}</p>{/if}
      </div>
      {#if t.action}
        <button
          type="button"
          class="rounded-lg px-2 py-1 text-sm font-semibold text-accent-ink hover:bg-surface-2"
          onclick={() => {
            t.action?.run();
            toasts.dismiss(t.id);
          }}>{t.action.label}</button
        >
      {/if}
      <button type="button" class="grid h-7 w-7 place-items-center rounded-full text-faint hover:bg-surface-2 hover:text-fg" aria-label="Dismiss" onclick={() => toasts.dismiss(t.id)}>
        <X size={15} />
      </button>
    </div>
  {/each}
</div>
