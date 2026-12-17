const CACHE_PREFIX = 'itusurv-command-';
const CACHE = CACHE_PREFIX + 'v1.5.0';
const ASSETS = ['./', './index.html', './assets/css/style.css', './assets/js/live-data.js', './assets/js/app.js', './manifest.webmanifest', './results.html', './assets/js/results.js', './data/all-results.json'];
const assetUrls = new Set(ASSETS.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key))
  )));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !assetUrls.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let response;
    try {
      response = await fetch(request);
    } catch (error) {
      const stored = await cache.match(request);
      if (stored) return stored;
      throw error;
    }
    if (response.ok) await cache.put(request, response.clone()).catch(() => {});
    return response;
  })());
});
