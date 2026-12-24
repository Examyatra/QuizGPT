/* Quiz GPT service worker
 * VERSION must always equal APP_VERSION in index.html (run: python3 check_version.py).
 * Changing this file (the VERSION line) is what makes browsers install an update.
 */
const VERSION = '2.02.112';

const SHELL_CACHE = 'quizgpt-shell-v' + VERSION;   // app files: replaced on every version
const LIB_CACHE = 'quizgpt-libs-v1';               // CDN libraries + fonts: kept across versions

const SHELL_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './fonts/NotoSans-Latin-Devanagari.ttf',
  './fonts/NotoSans-Latin-Devanagari-CIDToGID.bin',
  './fonts/hand/amita-devanagari-400.woff2',
  './fonts/hand/amita-devanagari-700.woff2',
  './fonts/hand/amita-latin-400.woff2',
  './fonts/hand/amita-latin-700.woff2',
  './fonts/hand/caveat-latin-400.woff2',
  './fonts/hand/caveat-latin-700.woff2',
  './fonts/hand/dancing-script-latin-400.woff2',
  './fonts/hand/dancing-script-latin-700.woff2',
  './fonts/hand/indie-flower-latin-400.woff2',
  './fonts/hand/kalam-devanagari-400.woff2',
  './fonts/hand/kalam-devanagari-700.woff2',
  './fonts/hand/kalam-latin-400.woff2',
  './fonts/hand/kalam-latin-700.woff2',
  './fonts/hand/patrick-hand-latin-400.woff2',
  './fonts/hand/architects-daughter-latin-400.woff2',
  './fonts/hand/handlee-latin-400.woff2',
  './fonts/hand/gloria-hallelujah-latin-400.woff2',
  './fonts/hand/permanent-marker-latin-400.woff2',
  './fonts/hand/shadows-into-light-latin-400.woff2',
  './fonts/hand/neucha-latin-400.woff2',
  './fonts/hand/coming-soon-latin-400.woff2',
  './fonts/hand/mynerve-latin-400.woff2',
  './fonts/hand/playpen-sans-deva-latin-400.woff2',
  './fonts/hand/playpen-sans-deva-latin-700.woff2',
  './fonts/hand/playpen-sans-deva-devanagari-400.woff2',
  './fonts/hand/playpen-sans-deva-devanagari-700.woff2',
  './fonts/hand/dekko-latin-400.woff2',
  './fonts/hand/dekko-devanagari-400.woff2',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon-32.png'
];

// Only these cross-origin hosts are cached (static, versioned libraries and fonts).
// Everything else (AI sites, Val Town gateway, OCR.space, radio streams, share links) goes straight to the network.
const LIB_HOSTS = ['cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    // v1.13.82: the app page and this worker are ONE pair. The page is fetched now and must say the same version as this file
    // (APP_VERSION in index.html == VERSION here). If a deploy is half-done the install fails and the browser retries later,
    // so a page of one version is never served by a worker of another version.
    const res = await fetch(new Request('./index.html', { cache: 'reload' }));
    if (!res || !res.ok) throw new Error('app page not available');
    const html = await res.clone().text(), m = /const APP_VERSION = '([^']+)'/.exec(html);
    if (m && m[1] !== VERSION) throw new Error('version mismatch: page ' + m[1] + ' / worker ' + VERSION);
    await cache.put('./index.html', res.clone());
    await cache.put('./', res.clone());
    await Promise.all(SHELL_FILES.slice(2).map(u => cache.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    // No skipWaiting here: the page applies the update only while the student is idle on the home screen (see SKIP_WAITING below).
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('quizgpt-shell-v') && k !== SHELL_CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  const d = event.data || {};
  if (d.type === 'SKIP_WAITING') self.skipWaiting();
  if (d.type === 'GET_VERSION' && event.ports && event.ports[0]) event.ports[0].postMessage({ version: VERSION });
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;   // audio/video streams, posts: not ours
  let url; try { url = new URL(req.url); } catch (e) { return; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // 1) page navigations
  const scopePath = new URL('./', self.registration.scope).pathname;
  const isAppPage = url.origin === self.location.origin && (url.pathname === scopePath || url.pathname === scopePath + 'index.html');
  if (req.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE);
      if (isAppPage) {
        // v1.13.82: the app page comes from THIS worker's own cache, so page and worker always have the same version and a new
        // version only appears when the new worker takes over (which the page allows only on the idle home screen). Nothing here
        // ever replaces the cached page with a newer one behind the worker's back.
        const hit = (await cache.match('./index.html', { ignoreSearch: true })) || (await cache.match('./', { ignoreSearch: true }));
        if (hit) return hit;
        try { const net = await fetch(req); if (net && net.ok) return net; } catch (e) {}
        return Response.error();
      }
      try {
        const net = await Promise.race([fetch(req), new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), 4000))]);
        if (net && net.ok) return net;
        throw new Error('bad');
      } catch (e) {
        return (await cache.match('./index.html', { ignoreSearch: true })) || (await cache.match('./', { ignoreSearch: true })) || Response.error();
      }
    })());
    return;
  }

  // 2) same-origin static files: cached copy first, refreshed in the background
  if (url.origin === self.location.origin) {
    if (isAppPage) return;   // not ours: only a navigation gets the paired app page
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE);
      const hit = await cache.match(req, { ignoreSearch: true });
      const refresh = fetch(req).then(r => { if (r && r.ok) cache.put(req, r.clone()).catch(() => {}); return r; }).catch(() => null);
      return hit || (await refresh) || Response.error();
    })());
    return;
  }

  // 3) known CDN libraries and fonts: cache first, saved after the first online load
  if (LIB_HOSTS.indexOf(url.hostname) !== -1) {
    event.respondWith((async () => {
      const cache = await caches.open(LIB_CACHE);
      const hit = await cache.match(req);
      if (hit) return hit;
      try {
        const net = await fetch(req);
        if (net && (net.ok || net.type === 'opaque')) cache.put(req, net.clone()).catch(() => {});
        return net;
      } catch (e) { return Response.error(); }
    })());
  }
  // everything else: not intercepted
});
