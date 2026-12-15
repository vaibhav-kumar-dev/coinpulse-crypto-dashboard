<script lang="ts">
  import { ExternalLink, Info, RotateCcw } from '@lucide/svelte';
  import { ui } from '../lib/ui.svelte';
</script>

<footer class="mx-auto mt-12 max-w-[1280px] px-4 pb-28 sm:px-6 md:pb-10 lg:px-8">
  <div class="flex items-start gap-3 rounded-2xl border border-warn/30 bg-warn-soft px-4 py-3 text-sm">
    <Info size={17} class="mt-0.5 shrink-0 text-warn" />
    <p>
      <strong class="font-semibold">Not financial advice. Demo app.</strong>
      <span class="text-muted">Holdings and alerts are fictional demo data stored only in your browser. Prices come from the public CoinGecko API when it is reachable, otherwise from bundled demo data.</span>
    </p>
  </div>
  <div class="mt-6 flex flex-col gap-4 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
    <p>
      Demo app by
      <a href="https://github.com/vaibhav-kumar-dev" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 font-semibold text-fg underline decoration-line-strong underline-offset-4 hover:decoration-accent-ink">
        Vaibhav Kumar <ExternalLink size={13} />
      </a>
      <span class="text-faint"> · Charts by <a href="https://www.tradingview.com/lightweight-charts/" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4 hover:text-fg">TradingView Lightweight Charts™</a></span>
    </p>
    <button
      type="button"
      class="inline-flex items-center gap-2 self-start rounded-xl border border-line px-3 py-2 font-semibold text-fg transition hover:border-loss/40 hover:bg-loss-soft hover:text-loss sm:self-auto"
      onclick={() => (ui.confirmReset = true)}
    >
      <RotateCcw size={15} /> Reset demo data
    </button>
  </div>
</footer>
