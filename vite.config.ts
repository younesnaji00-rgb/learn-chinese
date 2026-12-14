import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

// BASE_PATH is set by the GitHub Pages workflow to "/<repo>/".
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  base,
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png', 'icons/*.svg'],
      manifest: {
        name: 'HSK Sprint',
        short_name: 'HSK Sprint',
        description: 'New HSK 1–5 (2025 syllabus) in a year: daily lessons, spaced-repetition flashcards, speaking and handwriting practice, weekly tests.',
        lang: 'en',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'any',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // the whole course (data + ~1.5k stroke files) is precached so it works offline
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}', 'data/*.json', 'strokes/*.json'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        // the offline recognizer (WASM, ~6 MB) is fetched only if you use offline speech
        globIgnores: ['models/**', 'assets/vosk-*.js'],
        runtimeCaching: [
          { // offline speech model: downloaded once, on request
            urlPattern: ({ url }) => url.pathname.endsWith('.tar.gz'),
            handler: 'CacheFirst',
            options: { cacheName: 'vosk-model', expiration: { maxEntries: 2 } },
          },
          {
            urlPattern: ({ url }) => /\/assets\/vosk-.*\.js$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'vosk-engine', expiration: { maxEntries: 2 } },
          },
          { // recorded example sentences
            urlPattern: ({ url }) => url.hostname === 'raw.githubusercontent.com' && url.pathname.endsWith('.mp3'),
            handler: 'CacheFirst',
            options: { cacheName: 'sentence-audio', expiration: { maxEntries: 3000 }, cacheableResponse: { statuses: [0, 200] } },
          },
        ],
      },
    }),
  ],
  build: { target: 'es2020', chunkSizeWarningLimit: 7000 },
  test: { include: ['test/**/*.test.ts'] },
});
