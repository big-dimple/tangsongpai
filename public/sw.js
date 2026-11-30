/* TangSongPai lightweight static-asset Service Worker (cache-first for versioned assets, SWR for unhashed assets, network-first for HTML & build-info). */
const IMMUTABLE_CACHE = 'tangsongpai-immutable-v1';
const RUNTIME_CACHE = 'tangsongpai-runtime-v1';
const ALLOWED_CACHES = new Set([IMMUTABLE_CACHE, RUNTIME_CACHE]);

function isImmutableAsset(url) {
  if (!url.pathname.includes('/assets/')) return false;
  if (url.pathname.endsWith('/manifest.json') || url.pathname.endsWith('.json')) return false;
  if (url.searchParams.has('v')) return true;
  // Content-hashed static atlases, tools, climax cards, hero eyes, and boss art
  if (
    /\/assets\/(?:atlases|handdrawn-tools|handdrawn-climax|tangsong-eyes|boss)\/[^/]+-[a-f0-9]{8,}(?:\.(?:thumbnail|detail))?\.(?:webp|png)$/.test(
      url.pathname,
    )
  ) {
    return true;
  }
  // Vite content-hashed JS/CSS/font/media chunks directly under /assets/
  if (/\/assets\/[^/]+-[A-Za-z0-9_-]{6,}\.(?:js|css|woff2?|webp|png|svg)$/.test(url.pathname)) {
    return true;
  }
  return false;
}

function isNetworkOnly(url) {
  return /\/build-info\.json$/.test(url.pathname) || /\/sw\.js$/.test(url.pathname);
}

self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(names => Promise.all(names.filter(name => !ALLOWED_CACHES.has(name)).map(name => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

async function safeCachePut(cacheName, request, response) {
  if (!response || !response.ok || response.status !== 200 || response.type !== 'basic') return;
  try {
    const cache = await caches.open(cacheName);
    await cache.put(request, response);
  } catch {
    /* QuotaExceededError or private-mode restrictions must never break network delivery. */
  }
}

async function cacheFirst(event, request) {
  try {
    const cache = await caches.open(IMMUTABLE_CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;
  } catch {
    /* Fall through to network when CacheStorage is unavailable. */
  }
  const response = await fetch(request);
  if (response && response.ok && response.status === 200 && response.type === 'basic') {
    event.waitUntil(safeCachePut(IMMUTABLE_CACHE, request, response.clone()));
  }
  return response;
}

async function staleWhileRevalidate(event, request) {
  let cached;
  try {
    const cache = await caches.open(RUNTIME_CACHE);
    cached = await cache.match(request);
  } catch {
    cached = undefined;
  }
  const networkPromise = fetch(request)
    .then(response => {
      if (response && response.ok && response.status === 200 && response.type === 'basic') {
        return safeCachePut(RUNTIME_CACHE, request, response.clone()).then(() => response);
      }
      return response;
    })
    .catch(error => {
      if (cached) return cached;
      throw error;
    });
  if (cached) {
    event.waitUntil(networkPromise.catch(() => undefined));
    return cached;
  }
  return networkPromise;
}

async function networkFirst(event, request) {
  try {
    const response = await fetch(request);
    if (response && response.ok && response.status === 200 && response.type === 'basic') {
      event.waitUntil(safeCachePut(RUNTIME_CACHE, request, response.clone()));
    }
    return response;
  } catch (error) {
    try {
      const cache = await caches.open(RUNTIME_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
    } catch {
      /* Ignore cache lookup failure while offline. */
    }
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET') return;
  if (request.headers.has('range')) return;
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (isNetworkOnly(url)) return;

  if (request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html')) {
    event.respondWith(networkFirst(event, request));
    return;
  }
  if (isImmutableAsset(url)) {
    event.respondWith(cacheFirst(event, request));
    return;
  }
  if (url.pathname.includes('/assets/')) {
    event.respondWith(staleWhileRevalidate(event, request));
  }
});
