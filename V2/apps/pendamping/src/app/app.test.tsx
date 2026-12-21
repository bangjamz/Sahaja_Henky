import { vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { matchRoutes, createMemoryRouter, RouterProvider } from 'react-router'
import kamus from '../teks/id.json'
import { navSamping, navUtama } from './nav'
import { rute } from './router'

function buka(jalur: string) {
  render(<RouterProvider router={createMemoryRouter(rute, { initialEntries: [jalur] })} />)
}

describe('cangkang pendamping', () => {
  it('bilah bawah fasilitator berisi empat tujuan utama', () => {
    expect(navUtama.map((n) => n.ke)).toEqual(['/', '/sesi', '/kelas', '/lainnya'])
  })

  it('setiap tujuan navigasi punya rute', () => {
    for (const item of [...navUtama, ...navSamping.flatMap((k) => k.item)]) {
      expect(matchRoutes(rute, item.ke)?.at(-1)?.route.path).not.toBe('*')
      expect(matchRoutes(rute, item.ke)).not.toBeNull()
    }
  })

  afterEach(() => {
    localStorage.clear()
    vi.unstubAllGlobals()
  })

  it.each([
    '/',
    '/dasbor',
    '/peneliti',
    '/fasilitator',
    '/kelas',
    '/ekspor',
    '/kelola/pengguna',
    '/masuk',
  ])('menutup navigasi sebelum login di %s', async (path) => {
    buka(path)
    expect(await screen.findByLabelText('Email')).toBeVisible()
    expect(screen.queryByRole('navigation')).toBeNull()
    expect(screen.getByText(/Kembali ke halaman utama/)).toHaveAttribute('href', '/')
  })

  it('menolak sesi kadaluarsa', async () => {
    localStorage.setItem('sahaja.staf.token', 'expired')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 401 })),
    )
    buka('/dasbor')
    expect(await screen.findByLabelText('Email')).toBeVisible()
    expect(localStorage.getItem('sahaja.staf.token')).toBeNull()
  })

  it('halaman Lainnya memuat semua tujuan yang tidak ada di bilah bawah', async () => {
    localStorage.setItem('sahaja.staf.token', 'sample')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ id: 1, roles: [] })),
    )
    buka('/lainnya')
    const diBilah = new Set(navUtama.map((n) => n.ke))
    const sisa = navSamping.flatMap((k) => k.item).filter((i) => !diBilah.has(i.ke))
    const utama = await screen.findByRole('main')
    for (const item of sisa) {
      expect(utama.querySelector(`a[href="${item.ke}"]`)).not.toBeNull()
    }
  })

  it('memakai sapaan Anda di pesan offline', () => {
    expect(kamus['umum.offline']).toMatch(/\bAnda\b/)
  })
})
