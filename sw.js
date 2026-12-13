const CACHE = 'alfido-tech-v2';
const SHELL = ['/offline.html','/assets/alfido.css','/assets/alfido.js','/assets/brand.webp','/assets/icons.svg','/assets/jakarta.woff2'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(store => store.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.delete('alfido-tech-v1').then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode !== 'navigate' && !SHELL.includes(url.pathname)) return;
  event.respondWith(fetch(request).catch(async () => {
    const store = await caches.open(CACHE);
    return (await store.match(request.mode === 'navigate' ? '/offline.html' : url.pathname)) || Response.error();
  }));
});
