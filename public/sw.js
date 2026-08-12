// public/sw.js

// Core localized offline caching asset registry groups
const AUDIO_CORE_CACHE = 'aurastream-local-v1';
const APPLICATION_SHELL_FILES = [
  '/',
  '/index.html',
  '/assets/index.js',
  '/assets/index.css'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(AUDIO_CORE_CACHE).then((cache) => {
      console.log('[AuraStream Service Worker] Pre-caching structural system interfaces.');
      return cache.addAll(APPLICATION_SHELL_FILES).catch(() => {
        console.warn('[AuraStream SW] Asset warming will resolve completely during active runtime fetch calls.');
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Intercepts local requests to load the app completely offline without an internet layer
self.addEventListener('fetch', (event) => {
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request).then((networkResponse) => {
        // Cache newly discovered structural layout assets dynamically
        if (networkResponse.status === 200 && event.request.url.startsWith(self.location.origin)) {
          const cacheCopy = networkResponse.clone();
          caches.open(AUDIO_CORE_CACHE).then((cache) => cache.put(event.request, cacheCopy));
        }
        return networkResponse;
      }).catch(() => new Response('Offline system node layer asset unavailable', { status: 404 }));
    })
  );
});
