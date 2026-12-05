const CACHE_NAME = 'wmm-shell-v1';
const CORE_ASSETS = [
  '/',
  '/gamesConfig.json',
  '/favicon.ico',
  '/favicon-48x48.png',
  '/favicon-192x192.png',
  '/og-logo.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname === '/health') return;

  // Network-first with 3.5s timeout fallback to cache for weak networks
  event.respondWith(
    new Promise((resolve) => {
      let settled = false;
      const timer = setTimeout(async () => {
        if (settled) return;
        const cached = await caches.match(req) || (req.mode === 'navigate' ? await caches.match('/') : null);
        if (cached && !settled) {
          settled = true;
          resolve(cached);
        }
      }, 3500);

      fetch(req)
        .then((resp) => {
          clearTimeout(timer);
          if (resp && resp.ok) {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
          }
          if (!settled) {
            settled = true;
            resolve(resp);
          }
        })
        .catch(async () => {
          clearTimeout(timer);
          if (settled) return;
          const cached = await caches.match(req) || (req.mode === 'navigate' ? await caches.match('/') : null);
          settled = true;
          resolve(cached || new Response('Offline', { status: 503, statusText: 'Offline' }));
        });
    })
  );
});
