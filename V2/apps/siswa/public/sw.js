// Service Worker SAHAJA S1 (offline-first untuk app shell dan aset lokal).
const CACHE_NAMA = 'sahaja-s1-v1'
const ASET_INTI = [
  '/',
  '/manifest.webmanifest',
  '/aset/maskot-saja.png',
  '/aset/maskot-haja.png',
  '/aset/panggung-pesisir.png',
  '/aset/ilustrasi-sesi3.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAMA)
      .then((cache) => cache.addAll(ASET_INTI))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAMA).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || req.url.includes('/api/')) return
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone()
            caches.open(CACHE_NAMA).then((c) => c.put(req, copy))
          }
          return res
        })
        .catch(() => cached)
      return cached || fetchPromise
    }),
  )
})
