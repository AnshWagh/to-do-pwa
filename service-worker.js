const CACHE_NAME = 'todo-cache-v1';
const FILES_TO_CACHE = [
  '/',               // index.html
  '/index.html',
  '/style.css',
  '/script.js',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

// Install: cache resources
self.addEventListener('install', (evt) => {
  evt.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', (evt) => {
  evt.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      )
    )
  );
  self.clients.claim();
});

// Fetch: respond with cache first, then network, and update cache
self.addEventListener('fetch', (evt) => {
  // Only handle GET requests
  if (evt.request.method !== 'GET') return;

  evt.respondWith(
    caches.match(evt.request).then((cached) => {
      if (cached) return cached;
      return fetch(evt.request)
        .then((response) => {
          // Put a copy in the cache
          return caches.open(CACHE_NAME).then((cache) => {
            // Clone because response is a stream
            cache.put(evt.request, response.clone());
            return response;
          });
        })
        .catch(() => {
          // Optional: return offline fallback for navigation requests
          if (evt.request.mode === 'navigate') {
            return caches.match('/index.html');
          }
        });
    })
  );
});
