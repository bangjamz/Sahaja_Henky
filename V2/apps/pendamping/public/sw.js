// Service Worker SAHAJA Pendamping S2 (cache app shell ringan).
const CACHE_NAMA = 'sahaja-s2-v1'
self.addEventListener('install', () => {
  self.skipWaiting()
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAMA).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})
