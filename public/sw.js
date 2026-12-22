// DistriSync ERP - Offline Field Service Worker
const CACHE_NAME = 'distrisync-offline-v2';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/cv.html',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('Some assets failed to precache:', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch strategy: Cache First with Network Fallback, updating cache in background
self.addEventListener('fetch', (event) => {
  // Only handle GET requests and skip chrome-extension or external analytics
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Skip WebSocket, API proxy, and WebAssembly binaries from service worker interception
  if (url.protocol === 'ws:' || url.protocol === 'wss:' || url.pathname.endsWith('.wasm')) return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Fetch fresh copy in background to keep cache up-to-date
        fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, networkResponse.clone());
              });
            }
          })
          .catch(() => {
            // Network failure is fine; cached response is already returned
          });
        return cachedResponse;
      }

      // If not in cache, fetch from network and cache successful responses
      return fetch(event.request)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200) {
            return networkResponse;
          }
          // Do not cache html responses for static asset requests
          const contentType = networkResponse.headers.get('content-type') || '';
          if (!contentType.includes('text/html') || event.request.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html')) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          // If offline and request is for navigation, return cached index.html
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html');
          }
          return new Response('Network unavailable. App is in offline mode.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain' }
          });
        });
    })
  );
});
