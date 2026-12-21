import { Ruang } from '../features/riset/Ruang'
import {
  ambilTokenStaf,
  hapusSesiStaf,
  headerAuthStaf,
  simpanSesiStaf,
} from '../features/auth/authStore'
import { createBrowserRouter, redirect, Outlet, type RouteObject } from 'react-router'
import { AkunDanMasuk } from '../features/auth/AkunDanMasuk'
import { BerandaPendamping } from '../features/beranda/BerandaPendamping'
import { LogbookObservasi } from '../features/kelas/LogbookObservasi'
import { SesiDanKelas } from '../features/kelas/SesiDanKelas'
import { KelolaKonten } from '../features/kelola/KelolaKonten'
import { KelolaPengguna } from '../features/kelola/KelolaPengguna'
import { KelolaSiswa } from '../features/kelola/KelolaSiswa'
import { Lainnya } from '../features/lainnya/Lainnya'
import { Eskalasi } from '../features/moderasi/Eskalasi'
import { Moderasi } from '../features/moderasi/Moderasi'
import { AnalisisStatistik } from '../features/riset/AnalisisStatistik'
import { DasborPeneliti } from '../features/riset/DasborPeneliti'
import { EksporData } from '../features/riset/EksporData'
import { ValidasiDanUsability } from '../features/riset/ValidasiDanUsability'
import { BantuanDanPanduan } from '../features/umum/BantuanDanPanduan'
import { Disiapkan } from '../features/umum/Disiapkan'
import { TidakDitemukan } from '../features/umum/TidakDitemukan'
import { t, type KunciTeks } from '../teks'
import { CangkangPendamping } from './CangkangPendamping'

const sementara = (path: string, judul: KunciTeks): RouteObject => ({
  path,
  element: <Disiapkan judul={t(judul)} />,
})

async function verifyStaff() {
  const token = ambilTokenStaf()
  if (!token) throw redirect('/masuk')
  const response = await fetch('/api/auth/saya', { headers: headerAuthStaf(), cache: 'no-store' })
  if (response.status === 401 || response.status === 403) {
    if (token === ambilTokenStaf()) hapusSesiStaf()
    throw redirect('/masuk')
  }
  if (!response.ok) throw Error('Sesi tidak dapat diperiksa.')
  const profile = await response.json()
  if (token !== ambilTokenStaf() || !profile.id || !Array.isArray(profile.roles)) {
    throw redirect('/masuk')
  }
  simpanSesiStaf(token, profile)
  return null
}

function PublicLogin({ mode }: { mode: 'masuk' | 'lupa' | 'reset' }) {
  return (
    <main className="staff-login">
      <div>
        <a className="staff-brand" href="/" aria-label="SAHAJA, kembali ke halaman utama">
          <img src="/aset/kuncup.svg" width="42" height="42" alt="" />
          SAHAJA
        </a>
        <AkunDanMasuk modeAwal={mode} />
        <a className="staff-home" href="/">
          ← Kembali ke halaman utama
        </a>
      </div>
    </main>
  )
}

export const rute: RouteObject[] = [
  { path: '/masuk', element: <PublicLogin mode="masuk" /> },
  { path: '/lupa-sandi', element: <PublicLogin mode="lupa" /> },
  { path: '/reset-sandi', element: <PublicLogin mode="reset" /> },
  {
    loader: verifyStaff,
    shouldRevalidate: () => true,
    element: <Outlet />,
    hydrateFallbackElement: <p role="status">Memeriksa sesi…</p>,
    errorElement: (
      <main className="staff-login">
        <div>
          Sesi belum bisa diperiksa. Periksa koneksi Anda.
          <br />
          <a href={location.href}>Coba lagi</a> · <a href="/">Halaman utama</a>
        </div>
      </main>
    ),
    children: [
      { path: '/peneliti', element: <Ruang /> },
      { path: '/fasilitator', element: <Ruang /> },
      {
        path: '/',
        element: <CangkangPendamping />,
        children: [
          { index: true, element: <BerandaPendamping /> },
          { path: 'sesi', element: <SesiDanKelas /> },
          { path: 'kelas', element: <SesiDanKelas /> },
          { path: 'moderasi', element: <Moderasi /> },
          { path: 'eskalasi', element: <Eskalasi /> },
          { path: 'logbook', element: <LogbookObservasi /> },
          { path: 'dasbor', element: <DasborPeneliti /> },
          { path: 'validasi', element: <ValidasiDanUsability /> },
          { path: 'statistik', element: <AnalisisStatistik /> },
          { path: 'kelengkapan', element: <DasborPeneliti /> },
          { path: 'ekspor', element: <EksporData /> },
          sementara('kelola/sekolah', 'nav.sekolah'),
          { path: 'kelola/siswa', element: <KelolaSiswa /> },
          { path: 'kelola/konten', element: <KelolaKonten /> },
          { path: 'kelola/pengguna', element: <KelolaPengguna /> },
          { path: 'bantuan', element: <BantuanDanPanduan /> },
          sementara('notifikasi', 'nav.notifikasi'),
          { path: 'akun', element: <AkunDanMasuk modeAwal="masuk" /> },
          { path: 'lainnya', element: <Lainnya /> },
          { path: '*', element: <TidakDitemukan /> },
        ],
      },
    ],
  },
]
const basis = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export const router = createBrowserRouter(rute, { basename: basis })
