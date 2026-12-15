<script lang="ts">
  import type { Snippet } from 'svelte';
  import { onMount } from 'svelte';
  import { fade, fly, scale } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import { X } from '@lucide/svelte';
  import { dur, lockScroll } from '../lib/motion';

  let {
    title,
    description,
    onclose,
    children,
    width = 'max-w-lg',
  }: { title: string; description?: string; onclose: () => void; children: Snippet; width?: string } = $props();

  const titleId = $props.id();
  let panel: HTMLDivElement | undefined = $state();
  const isPhone = window.matchMedia('(max-width: 639px)').matches;

  const focusables = () =>
    panel ? Array.from(panel.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])')) : [];

  onMount(() => {
    const previous = document.activeElement as HTMLElement | null;
    const first = panel?.querySelector<HTMLElement>('[data-autofocus]') ?? focusables()[1] ?? panel;
    requestAnimationFrame(() => first?.focus());
    const unlock = lockScroll();
    return () => {
      unlock();
      previous?.focus?.();
    };
  });

  function onkeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onclose();
    } else if (e.key === 'Tab') {
      const els = focusables();
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  function enter(node: Element) {
    return isPhone ? fly(node, { y: 400, duration: dur(380), easing: cubicOut, opacity: 1 }) : scale(node, { start: 0.94, duration: dur(260), easing: cubicOut });
  }
  function leave(node: Element) {
    return isPhone ? fly(node, { y: 400, duration: dur(240), opacity: 1 }) : scale(node, { start: 0.96, duration: dur(160) });
  }
</script>

<div class="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="presentation">
  <button
    type="button"
    class="absolute inset-0 cursor-default bg-black/50 backdrop-blur-sm"
    aria-label="Close dialog"
    tabindex="-1"
    onclick={onclose}
    transition:fade={{ duration: dur(200) }}
  ></button>
  <div
    bind:this={panel}
    class="relative max-h-[92dvh] w-full {width} overflow-y-auto rounded-t-3xl border border-line bg-surface p-5 shadow-2xl sm:rounded-3xl sm:p-6"
    role="dialog"
    aria-modal="true"
    aria-labelledby={titleId}
    tabindex="-1"
    {onkeydown}
    in:enter
    out:leave
  >
    <div class="mx-auto mb-3 h-1 w-10 rounded-full bg-line-strong sm:hidden" aria-hidden="true"></div>
    <div class="mb-5 flex items-start justify-between gap-4">
      <div>
        <h2 id={titleId} class="text-lg font-semibold tracking-tight">{title}</h2>
        {#if description}<p class="mt-1 text-sm text-muted">{description}</p>{/if}
      </div>
      <button type="button" class="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-fg" aria-label="Close" onclick={onclose}>
        <X size={18} />
      </button>
    </div>
    {@render children()}
  </div>
</div>
