<script lang="ts">
  import { Tween } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import { dur } from '../lib/motion';

  let {
    value,
    format,
    duration = 900,
    class: cls = '',
  }: { value: number; format: (n: number) => string; duration?: number; class?: string } = $props();

  const tween = new Tween(0, { easing: cubicOut });

  $effect(() => {
    void tween.set(value, { duration: dur(duration) });
  });
</script>

<span class="num {cls}">{format(tween.current)}</span>
