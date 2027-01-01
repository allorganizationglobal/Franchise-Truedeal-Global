/* TRUEDEAL GLOBAL Franchise — Lightweight Network-First Service Worker */
const CACHE_NAME = 'tdg-franchise-shell-v3';
const APP_SHELL = [
  '/',
  '/manifest.webmanifest',
  '/assets/opt/truedeal-logo-96.webp?v=2027',
  '/assets/truedeal_logo.png?v=2027',
  '/assets/truedeal_logo_192.png?v=2027'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only handle same-origin GET requests; never cache API routes or external payments
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;
  if (url.pathname === '/sw.js') return;

  // Network-first strategy so live pricing, availability & updates are always fresh
  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (
          networkResponse &&
          networkResponse.status === 200 &&
          networkResponse.type === 'basic'
        ) {
          const isShellAsset =
            request.mode === 'navigate' ||
            url.pathname === '/' ||
            url.pathname === '/manifest.webmanifest' ||
            url.pathname.startsWith('/assets/truedeal_logo') ||
            url.pathname === '/assets/apple-touch-icon.png';

          if (isShellAsset) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseClone).catch(() => undefined);
            });
          }
        }
        return networkResponse;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
          const fallback = await caches.match('/');
          if (fallback) return fallback;
        }
        return new Response('Offline — please reconnect to load the latest portal data.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      })
  );
});
