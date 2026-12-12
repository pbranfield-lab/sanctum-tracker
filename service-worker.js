const scope = self.registration.scope;
const cachePrefix = `sanctum-tracker-shell:${scope}:`;
const shellCache = `${cachePrefix}v1`;
const indexPage = new URL('index.html', scope).href;
const installScript = new URL('pwa-install.js', scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(shellCache).then(cache => cache.addAll(
    [indexPage, installScript].map(url => new Request(url, { cache: 'reload' }))
  )));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(cachePrefix) && key !== shellCache) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  let fallback;
  if (request.mode === 'navigate' && (request.url === scope || request.url === indexPage)) {
    fallback = indexPage;
  } else if (request.url === installScript) {
    fallback = installScript;
  } else {
    return; // Never intercept workout data, GitHub sync, or other app requests.
  }
  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(shellCache);
    return (await cache.match(fallback)) || Response.error();
  }));
});
