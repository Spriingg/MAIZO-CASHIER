// Tampilkan dari cache dulu (instan walau sinyal jelek), perbarui di belakang; versi baru muncul saat dibuka berikutnya.
const CACHE = 'maizo-kasir';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'index.html', 'manifest.json', 'icon.png'])));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const url = e.request.url.split(/[?#]/)[0];
  const cache = caches.open(CACHE);
  const update = fetch(url, { cache: 'no-cache' }).then(async r => {
    if (r.ok) await (await cache).put(url, r.clone());
    return r;
  });
  e.waitUntil(update.catch(() => {}));
  e.respondWith(cache.then(c => c.match(url)).then(hit => hit || update));
});
