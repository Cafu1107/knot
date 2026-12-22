// Template: the build writes it to dist/sw.js with BUILD and FILES filled in (tools/service-worker.mjs).
// BUILD changes whenever any file of the site changes, so every deploy gets a fresh cache and the old one is deleted:
// files without a hash in their name (privacy.html, the manifest, the icons) can no longer stay stale forever.
const CACHE = 'knot-' + '__BUILD__'
const FILES = __FILES__
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))) })
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  const put = (r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)) } return r }
  // Lessons are the same for everyone, so the page itself is fetched fresh when online and served from the cache when not.
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).then(put).catch(() => caches.match(e.request).then((r) => r || caches.match('./'))))
  else e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then(put)))
})
