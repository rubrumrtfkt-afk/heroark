import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const rawBase = process.env.VITE_BASE_PATH || '/';
const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

function heroarkPwaPlugin(basePath: string): Plugin {
  const manifestContent = {
    name: 'HeroArk — 2027 Periodization',
    short_name: 'HeroArk',
    description: 'Mobile-first calisthenics periodization tracker for Full Planche & Full Front Lever',
    theme_color: '#0b0e14',
    background_color: '#0b0e14',
    display: 'standalone',
    orientation: 'portrait',
    start_url: basePath,
    scope: basePath,
    icons: [
      {
        src: `${basePath}icon-192.png`,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${basePath}icon-512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any maskable',
      },
    ],
  };

  return {
    name: 'heroark-pwa-generator',
    apply: 'build',
    writeBundle(options) {
      const outDir = options.dir ? path.resolve(options.dir) : path.resolve('dist');
      fs.writeFileSync(
        path.join(outDir, 'manifest.webmanifest'),
        JSON.stringify(manifestContent, null, 2)
      );

      const assetsDir = path.join(outDir, 'assets');
      const assetFiles = fs.existsSync(assetsDir)
        ? fs.readdirSync(assetsDir).map((f: string) => `${basePath}assets/${f}`)
        : [];

      const precacheUrls = [
        basePath,
        `${basePath}index.html`,
        `${basePath}manifest.webmanifest`,
        `${basePath}icon.svg`,
        `${basePath}icon-192.png`,
        `${basePath}icon-512.png`,
        `${basePath}apple-touch-icon.png`,
        ...assetFiles,
      ];

      const cacheVersion = `heroark-${Date.now()}`;
      const indexUrl = `${basePath}index.html`;
      const swSource = `const CACHE_NAME = '${cacheVersion}';
const PRECACHE_URLS = ${JSON.stringify(precacheUrls, null, 2)};
const INDEX_URL = '${indexUrl}';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, copy));
          return res;
        })
        .catch(() => caches.match(INDEX_URL))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, copy));
        }
        return res;
      });
    })
  );
});
`;
      fs.writeFileSync(path.join(outDir, 'sw.js'), swSource);
    },
  };
}

export default defineConfig({
  base: normalizedBase,
  plugins: [react(), heroarkPwaPlugin(normalizedBase)],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
});
