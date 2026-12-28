// Lets the app open without internet. Online, people always get the newest files.
const CACHE = 'coinda-files';
const FILES = ['./', 'index.html', 'style.css', 'art.js', 'app.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const from = new URL(e.request.url).origin;
  if (e.request.method !== 'GET' || (from !== location.origin && !FONTS.includes(from))) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (from !== location.origin) { // fonts never change, so the saved copy is used first
      const saved = await cache.match(e.request);
      if (saved) return saved;
    }
    try {
      const res = await fetch(e.request);
      if (res.ok) e.waitUntil(cache.put(e.request, res.clone()));
      return res;
    } catch (err) {
      const hit = await cache.match(e.request, { ignoreSearch: from === location.origin }) || (e.request.mode === 'navigate' && await cache.match('./'));
      if (hit) return hit;
      throw err;
    }
  })());
});
