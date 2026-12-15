<script lang="ts">
  import { Sun, Moon } from '@lucide/svelte';
  import { cubicOut } from 'svelte/easing';
  import { theme } from '../lib/theme.svelte';
  import { dur } from '../lib/motion';

  function spin(_node: Element, { reverse = false }: { reverse?: boolean } = {}) {
    return {
      duration: dur(380),
      easing: cubicOut,
      css: (t: number) => `transform: rotate(${(1 - t) * (reverse ? -90 : 90)}deg) scale(${0.4 + 0.6 * t}); opacity: ${t}`,
    };
  }
</script>

<button
  type="button"
  class="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl border border-line bg-surface text-fg transition hover:border-line-strong hover:bg-surface-2 active:scale-95"
  aria-label={theme.isDark ? 'Switch to light theme' : 'Switch to dark theme'}
  title={theme.isDark ? 'Light theme' : 'Dark theme'}
  onclick={() => theme.toggle()}
>
  {#key theme.mode}
    <span class="absolute inset-0 grid place-items-center" in:spin out:spin={{ reverse: true }}>
      {#if theme.isDark}<Moon size={18} />{:else}<Sun size={18} />{/if}
    </span>
  {/key}
</button>
