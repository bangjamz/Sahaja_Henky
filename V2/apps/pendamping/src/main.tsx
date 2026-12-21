import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { router } from './app/router'
import './gaya.css'

const akar = document.getElementById('root')
if (!akar) throw new Error('Elemen #root tidak ditemukan')

createRoot(akar).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)

if (!('demoSahaja' in window) && import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {
      // Login tetap tersedia saat browser menolak service worker.
    })
  })
}
