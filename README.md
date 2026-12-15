# CoinPulse

**A cyber-terminal crypto portfolio dashboard with a live 3D holographic globe, live CoinGecko prices, P&L tracking, interactive charts, a watchlist and price alerts, and a full offline demo mode.**

![Svelte](https://img.shields.io/badge/Svelte_5-runes-FF3E00?logo=svelte&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-r187-000000?logo=threedotjs&logoColor=white)
![Lightweight Charts](https://img.shields.io/badge/Lightweight_Charts-5-131722)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

**Live demo:** https://vaibhav-kumar-dev.github.io/coinpulse-crypto-dashboard/

> Not financial advice. Demo app: holdings and alerts are fictional and stored only in your browser.

## Screenshots

| Desktop, light | Desktop, dark |
| --- | --- |
| ![CoinPulse portfolio, light theme](docs/screenshots/home-desktop-light.png) | ![CoinPulse portfolio, dark theme](docs/screenshots/home-desktop-dark.png) |

<p align="center">
  <img src="docs/screenshots/home-mobile-dark.png" alt="CoinPulse portfolio on a phone, dark theme" width="300" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/coin-bitcoin-mobile-light.png" alt="CoinPulse coin detail sheet on a phone, light theme" width="300" />
</p>

More views (markets, alerts, coin detail in both themes) are in [`docs/screenshots`](docs/screenshots).

## Features

- **Cyber trading terminal look**: Space Grotesk display type, JetBrains Mono for every number and ticker, near-black panels with neon lime and cyan, hairline glowing borders with corner brackets, a cursor spotlight on panels and a subtle CRT scan-line overlay. The light theme is a "paper terminal": off-white paper, ink type and lime accents.
- **Live price marquee** across the top of the app with every tracked coin; it flashes on each tick, pauses on hover and links to the coin.
- **Signature 3D hero**: a slowly rotating holographic globe made of points, with glowing transaction arcs flying between nodes and four metal coins orbiting it. Each coin pulses green or red when its price ticks up or down. A smaller spinning 3D coin sits in the coin detail drawer header.
- **Portfolio overview**: animated total balance, 24h change, all-time profit and loss, cost basis, best performer and a 7-day portfolio value chart (with 7D high, low and swing) with hover read-out.
- **Allocation donut**: pure SVG, animated reveal, hover or focus a coin to see its share and value.
- **Holdings**: table on desktop, cards on phones, with live price flashes, 7-day sparklines, average buy price and P&L per coin; delete with undo.
- **Coin detail drawer** (bottom sheet on phones): TradingView Lightweight Charts area chart with 24H / 7D / 30D / 90D / 1Y ranges, 24h range bar, market cap, volume, supply, all-time high and your own position.
- **Markets and watchlist**: top 20 coins with search, sortable columns, watchlist filter, animated star toggle and 7-day sparklines; turns into cards on phones.
- **Add / edit holding modal**: coin search, inline validation, live cost / value / P&L preview, merges into an existing position with a weighted average price.
- **Price alerts**: above / below targets with quick presets, progress-to-target bars, and a triggered state (with toast) when the price crosses.
- **Live data with graceful fallback**: CoinGecko responses are cached in `localStorage` with timestamps, refreshed at most every 60 seconds, with a 2-minute back-off after a rate limit. If the API fails, the app switches to bundled demo prices and generated history and shows a **Live / Cached / Demo data** badge.
- **Light and dark themes**: follows the system by default, remembers your choice, animated icon swap.
- **Motion everywhere it helps**: see [3D & motion](#3d--motion); all toned down for `prefers-reduced-motion`.
- **Accessible**: keyboard-friendly, visible focus rings, labelled icon buttons, Esc closes dialogs, focus is trapped and restored.
- Holdings, watchlist and alerts persist in `localStorage`, with a **Reset demo data** action in the footer.

## 3D & motion

- **The scene** (`src/lib/three/holoScene.ts`) is plain three.js, built entirely in code: about 2,600 points on a Fibonacci sphere (a layered-sine noise marks "continents" that glow brighter), shader-driven tube arcs whose glowing head travels between nodes and leaves a ping ring where it lands, dashed orbit paths, and four coins orbiting on tilted rings.
- **The coins** (`src/lib/three/coin.ts`) are metal discs with a reeded rim and raised lips. Their faces are drawn on a 2D canvas at runtime (generic BTC, ETH, SOL and DOGE style glyphs, or ticker letters for other coins) and used as both a colour map and a bump map, so the glyph looks embossed. Reflections come from three.js's procedural `RoomEnvironment`, so no HDR, model or texture is downloaded.
- **Live data hook-up**: the Svelte wrapper watches the orbiting coins' prices and calls `pulse()` on a tick, which lights the coin with an emissive green or red glow, a halo and a small scale bump.
- **Interaction**: gentle idle rotation, pointer parallax with a mouse, idle only on touch.
- **Performance**: the scene is dynamically imported, so three.js lives in its own chunk and the dashboard paints first behind an SVG placeholder; the canvas fades in after its first frame. Pixel ratio is capped (1.5 desktop, 1.25 phone), rendering pauses when the canvas is off screen or the tab is hidden, phones get fewer points and arcs, and on software WebGL the scene drops MSAA, renders at 1x and caps itself at 30 fps.
- **Accessibility and fallbacks**: with `prefers-reduced-motion` the scene renders one still frame and the marquee stops (it becomes a scrollable strip); without WebGL a static SVG globe is shown instead. Both themes have their own palette and blending (additive neon on dark, ink on paper for light).
- **UI motion**: staggered entrances, tweened numbers and bars, `animate:flip` list reordering, chart reveal, green/red price flashes, a blinking terminal cursor and the ticker marquee.

## Tech stack

- **Svelte 5 (runes)**: `$state`, `$derived` and `$effect` give fine-grained reactivity, which suits a dashboard where single prices tick.
- **TypeScript**: typed API payloads and store models keep the data flow safe; `svelte-check` runs on every build.
- **Vite**: fast dev server and a small static build that drops onto GitHub Pages.
- **Tailwind CSS v4**: design tokens as CSS variables, so both themes share one set of utility classes.
- **three.js**: a small, dependable WebGL layer for the procedural globe and coins, loaded lazily so it never blocks the first paint.
- **Space Grotesk and JetBrains Mono (Fontsource, self-hosted)**: a technical display face plus a mono face for tabular numbers, with no third-party font requests.
- **TradingView Lightweight Charts v5**: a small, fast canvas chart library built for financial price data.
- **svelte/motion and svelte/transition**: `Tween`, `fly`, `fade`, `scale` and `flip` for motion without extra dependencies.
- **Lucide icons** (`@lucide/svelte`): consistent, tree-shakeable icon set.
- **CoinGecko public API**: free market data with no API key.

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check with svelte-check, then build to dist/
npm run preview  # serve the production build locally
```

No API keys, accounts or backend are needed.

## Project structure

```
coinpulse-crypto-dashboard/
├── public/favicon.svg
├── docs/screenshots/          # README images
├── src/
│   ├── App.svelte             # layout, routing outlet, drawer and modals
│   ├── main.ts
│   ├── index.css              # Tailwind v4, theme tokens, keyframes
│   ├── components/
│   │   ├── views/             # Portfolio, Markets, Alerts pages
│   │   ├── three/             # HoloGlobe, MiniCoin and the SVG fallback (lazy 3D wrappers)
│   │   ├── portfolio/         # hero, value chart, allocation, holdings, watchlist
│   │   ├── alerts/            # alert form and alert rows
│   │   ├── coin/              # coin drawer, price chart, range tabs
│   │   └── *.svelte           # shared UI: header, nav, modal, toasts, sparkline...
│   ├── data/                  # coin seeds, demo portfolio, history generator
│   └── lib/                   # API + cache, stores (runes), router, formatting
│       └── three/             # globe scene, coin mesh, canvas coin art, render loop
└── index.html
```

## Deploy

GitHub Pages (the Vite `base` is `./`, and views use hash routes such as `#/markets`, so it works under a sub-path):

```bash
npm run build
# publish the dist/ folder to the gh-pages branch, for example:
npx gh-pages -d dist
```

## Author

Built by [Vaibhav Kumar](https://github.com/vaibhav-kumar-dev), freelance full-stack developer.

Market data from the [CoinGecko API](https://www.coingecko.com/en/api). Charts by [TradingView Lightweight Charts™](https://www.tradingview.com/lightweight-charts/).

## License

[MIT](LICENSE) © 2026 Vaibhav Kumar
