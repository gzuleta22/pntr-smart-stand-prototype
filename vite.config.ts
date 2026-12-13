import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  // Inline the (single, latin) font so the built site is text-only files (easy to publish to GitHub Pages)
  build: { assetsInlineLimit: 100_000_000 },
  server: { host: true, allowedHosts: true },
  preview: { host: true, allowedHosts: true },
})
