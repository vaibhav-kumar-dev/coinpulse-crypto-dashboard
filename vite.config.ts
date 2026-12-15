import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'

// base './' keeps the build working on GitHub Pages or any sub-path
export default defineConfig({ base: './', plugins: [svelte(), tailwindcss()] })
