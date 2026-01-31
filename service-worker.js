const CACHE_NAME = 'seabuddy-v1';

const PRECACHE_ASSETS = [
  '.',
  'index.html',
  'styles.css',
  'app.js',
  'manifest.json',
  'assets/icons/icon.svg',
  'assets/pets/Anglerfish.png',
  'assets/pets/Clownfish.png',
  'assets/pets/Crab.png',
  'assets/pets/Eel.png',
  'assets/pets/Jellyfish.png',
  'assets/pets/Seahorse.png',
  'assets/pets/Shark.png',
  'assets/pets/Shrimp.png',
  'assets/pets/Starfish.png',
  'assets/pets/Stingray.png',
  'assets/trash/Apple.png',
  'assets/trash/Bottle.png',
  'assets/trash/Can.png',
  'assets/trash/Lure.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) =>
      cached || fetch(event.request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      }).catch(() => cached)
    )
  );
});
