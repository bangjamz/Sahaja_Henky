// Service Worker SAHAJA S1 (cakupan khusus /siswa/, terpisah dari dasbor /pendamping/).
// Tidak pernah men-cache permintaan /api/ agar data sesi dan jawaban siswa tetap privat.
const CACHE_NAMA = 'sahaja-s1-v2'
const BASIS = self.registration.scope.endsWith('/')
  ? self.registration.scope
  : `${self.registration.scope}/`

const ASET_INTI = [
  BASIS,
  `${BASIS}manifest.webmanifest`,
  `${BASIS}ruang.html`,
  `${BASIS}aset/kuncup.svg`,
  `${BASIS}aset/kuncup-192.png`,
  `${BASIS}aset/kuncup-512.png`,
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
  if (req.method !== 'GET') return

  const url = new URL(req.url)
  // Jangan sentuh API, lintas origin, atau jalur di luar cakupan siswa (/siswa/).
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/pendamping/')) return
  if (!req.url.startsWith(BASIS)) return

  // Navigasi HTML memakai network-first agar pembaruan versi segera tampil saat daring.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone()
            caches.open(CACHE_NAMA).then((c) => c.put(req, copy))
          }
          return res
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match(BASIS))),
    )
    return
  }

  // Aset statis siswa memakai stale-while-revalidate.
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
