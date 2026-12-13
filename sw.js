// Cache only the public offline page and its static dependencies.
const CACHE = 'alfido-tech-v3-2a22ae30c46c';
const SHELL = [
  "/offline.html",
  "/assets/alfido.css?v=5700520eebc4",
  "/assets/alfido.js?v=a8f7426ebce7",
  "/assets/brand.webp",
  "/assets/icons.svg",
  "/assets/jakarta.woff2?v=153fc85b7029",
  "/assets/pages.css?v=71d65ab5735a"
];
const paths = new Map(SHELL.map(path => [new URL(path, self.location.origin).pathname, path]));

async function usable(response) {
  return response && response.status === 200 && !response.redirected &&
    (await response.clone().arrayBuffer()).byteLength > 0;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const store = await caches.open(CACHE);
    await Promise.allSettled(SHELL.map(async path => {
      const response = await fetch(path, {cache: 'reload'});
      if (await usable(response)) await store.put(path, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('alfido-tech-v') && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const page = request.mode === 'navigate';
  const asset = paths.get(url.pathname);
  if (!page && !asset) return;
  event.respondWith((async () => {
    let response;
    try {
      response = await fetch(request);
      // Never cache navigations, form data, API responses or certificate downloads.
      if (page) {
        const html = (response.headers.get('Content-Type') || '').includes('text/html');
        if (!html || response.status !== 200 || response.redirected || url.search ||
            !(url.pathname === '/' || url.pathname.endsWith('.html'))) return response;
        if (await usable(response)) return response;
        // Retry an empty public HTML document once, preserving the address bar.
        url.searchParams.set('retry', 'html-v3');
        const retry = await fetch(url.href, {cache: 'reload'});
        if (await usable(retry)) return retry;
      } else if (await usable(response)) return response;
    } catch (_) { /* Fall through to the public shell. */ }
    const store = await caches.open(CACHE);
    return (await store.match(page ? '/offline.html' : asset)) || response || Response.error();
  })());
});
