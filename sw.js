const key = 'mimosa-pages-v4';
const files = ['./index.html', './src/storage/profile.mjs', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png',
  './docs/jardin/index.html', './docs/jardin/jardin.svg?v=2', './docs/jardin/atelier.css?v=9',
  './docs/jardin/sons.js', './docs/jardin/potager.js?v=10', './docs/jardin/atelier.js?v=10'];
const urls = files.map(path => new URL(path, self.registration.scope).href);
self.oninstall = event => event.waitUntil(
  caches.open(key).then(cache => cache.addAll(files)).then(() => self.skipWaiting())
);
self.onactivate = event => event.waitUntil(self.clients.claim());
self.onfetch = event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const page = request.mode === 'navigate' && [self.registration.scope, urls[0]].includes(request.url.split('?')[0]);
  const garden = new URL('./docs/jardin/index.html', self.registration.scope).href;
  const gardenPage = request.mode === 'navigate' && [garden, new URL('./', garden).href].includes(request.url.split('?')[0]);
  if (!page && !gardenPage && !urls.includes(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(key);
    const path = page ? urls[0] : gardenPage ? garden : request.url;
    try {
      const response = await fetch(request);
      if (response.ok) {
        try { await cache.put(path, response.clone()); } catch {}
        return response;
      }
      return (await cache.match(path)) || response;
    } catch {
      return (await cache.match(path)) || Response.error();
    }
  })());
};
