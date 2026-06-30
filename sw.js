// sw.js — Pull-up Zero2One service worker
// Strategy:
//   • Precache the minimal app shell
//   • Navigation (HTML) requests   → network-first, fall back to cached shell (offline-friendly SPA)
//   • Same-origin static assets    → cache-first, populate cache on success
//   • Cross-origin / other requests → passthrough

const VERSION    = 'z2p-v1.1.1';
const CACHE_NAME = `z2p-cache-${VERSION}`;
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/app.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => {}) // never block install on a missing optional asset
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter(k => k.startsWith('z2p-cache-') && k !== CACHE_NAME)
          .map(k => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

// Allow the page to trigger an immediate activation when a new SW is waiting
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // don't touch cross-origin

  // SPA navigation: network-first, offline fallback to cached shell
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const cache = await caches.open(CACHE_NAME);
        cache.put('./index.html', fresh.clone()).catch(() => {});
        return fresh;
      } catch {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match('./index.html')) || Response.error();
      }
    })());
    return;
  }

  // Same-origin assets: cache-first
  event.respondWith((async () => {
    const cache  = await caches.open(CACHE_NAME);
    const hit    = await cache.match(req);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.status === 200 && res.type === 'basic') {
        cache.put(req, res.clone()).catch(() => {});
      }
      return res;
    } catch {
      return Response.error();
    }
  })());
});
