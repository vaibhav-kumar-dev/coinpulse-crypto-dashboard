import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'

// base './' keeps the build working on GitHub Pages or any sub-path
// three.js lives in its own lazy chunk (~570 kB min), loaded after the UI paints
export default defineConfig({ base: './', plugins: [svelte(), tailwindcss()], build: { chunkSizeWarningLimit: 700 } })
