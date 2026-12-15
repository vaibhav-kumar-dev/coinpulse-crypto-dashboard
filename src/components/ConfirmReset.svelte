<script lang="ts">
  import Modal from './Modal.svelte';
  import { portfolio } from '../lib/portfolio.svelte';
  import { toasts } from '../lib/toast.svelte';
  import { ui } from '../lib/ui.svelte';
  import { remove } from '../lib/storage';

  function reset() {
    portfolio.reset();
    remove('cache:markets');
    ui.confirmReset = false;
    toasts.push({ kind: 'success', title: 'Demo data restored', body: 'Holdings, watchlist and alerts are back to the demo set.' });
  }
</script>

<Modal title="Reset demo data?" description="This replaces your holdings, watchlist and alerts with the original demo set. It can’t be undone." onclose={() => (ui.confirmReset = false)} width="max-w-md">
  <div class="flex justify-end gap-2">
    <button type="button" class="h-11 rounded-xl border border-line px-4 text-sm font-semibold transition hover:bg-surface-2" data-autofocus onclick={() => (ui.confirmReset = false)}>Cancel</button>
    <button type="button" class="h-11 rounded-xl bg-loss px-4 text-sm font-semibold text-white transition hover:brightness-110 active:scale-[0.97]" onclick={reset}>Reset demo data</button>
  </div>
</Modal>
