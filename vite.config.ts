/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { viteSingleFile } from 'vite-plugin-singlefile'
import pkg from './package.json' with { type: 'json' }

// `vite build --mode single` produce un único HTML autocontenido, sin service worker.
export default defineConfig(({ mode }) => {
  const single = mode === 'single'
  return {
    define: { __APP_VERSION__: JSON.stringify(pkg.version) },
    base: single ? './' : (process.env.VITE_BASE ?? './'),
    build: single ? { assetsInlineLimit: 100_000_000, outDir: 'dist-single' } : {},
    resolve: single ? { alias: { 'virtual:pwa-register': fileURLToPath(new URL('./src/pwa-stub.ts', import.meta.url)) } } : {},
    plugins: single
      ? [viteSingleFile()]
      : [
          VitePWA({
            registerType: 'prompt',
            includeAssets: ['icons/icon.svg'],
            workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2,woff}'], navigateFallback: 'index.html' },
            manifest: {
              name: 'Mesa de luces',
              short_name: 'Mesa de luces',
              description: 'Planificador 3D de iluminación escénica',
              lang: 'es',
              theme_color: '#18181c',
              background_color: '#18181c',
              display: 'standalone',
              start_url: './',
              scope: './',
              icons: [
                { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
                { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
                { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
                { src: 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml' },
              ],
            },
          }),
        ],
    test: { include: ['tests/**/*.test.ts'] },
  }
})
