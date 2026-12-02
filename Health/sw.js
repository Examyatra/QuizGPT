/* V-Step service worker: app works fully offline after first visit */
const V = 'vstep-v2';   /* change this number whenever you update the app files */
const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png', './icons/favicon-32.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* page open: try network first (so updates arrive), fall back to saved copy after 3 s or when offline */
function pageFirst(req) {
  return new Promise(resolve => {
    let done = false;
    const saved = () => caches.match('./index.html').then(r => {
      if (!done) { done = true; resolve(r || Response.error()); }
    });
    const timer = setTimeout(saved, 3000);
    fetch(req).then(r => {
      clearTimeout(timer);
      if (r && r.ok) {
        const copy = r.clone();
        caches.open(V).then(c => c.put('./index.html', copy));
      }
      if (!done) { done = true; resolve(r); }
    }).catch(() => { clearTimeout(timer); saved(); });
  });
}

/* icons, manifest etc: show saved copy at once, refresh it in background */
function staleWhileRevalidate(req) {
  return caches.match(req).then(hit => {
    const net = fetch(req).then(r => {
      if (r && r.ok) { const copy = r.clone(); caches.open(V).then(c => c.put(req, copy)); }
      return r;
    }).catch(() => hit);
    return hit || net;
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;   /* cloud backup (jsonblob) is never touched */
  e.respondWith(req.mode === 'navigate' ? pageFirst(req) : staleWhileRevalidate(req));
});
