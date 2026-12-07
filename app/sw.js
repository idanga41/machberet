// keeps the app working on the iPad without internet once it has been opened once
const C = 'machberet-v2';
const FILES = ['./', './index.html', './clock.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './fonts/fonts.css',
  './fonts/rubik-hebrew-500-normal.woff2', './fonts/rubik-hebrew-700-normal.woff2', './fonts/rubik-hebrew-800-normal.woff2',
  './fonts/rubik-latin-500-normal.woff2', './fonts/rubik-latin-700-normal.woff2', './fonts/rubik-latin-800-normal.woff2',
  './fonts/varela-round-hebrew-400-normal.woff2', './fonts/varela-round-latin-400-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// network first, so updates arrive; the cache answers when offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
