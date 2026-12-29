// Network first: always the newest version online, the last saved copy when there is no internet.
const CACHE = 'canciones-v2';
const FILES = ['./', 'index.html', 'common.js', 'cue.js', 'lib/jsQR.js', 'canciones.csv', 'manifest.webmanifest', 'icon.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = url.origin + url.pathname; // canciones.csv is asked with ?v=, saved without it.
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy))); }
    return res;
  }).catch(() => caches.match(key).then(r => r || Response.error())));
});
