import { createBrowserRouter, type RouteObject } from 'react-router'
import { BerandaPendamping } from '../features/beranda/BerandaPendamping'
import { LogbookObservasi } from '../features/kelas/LogbookObservasi'
import { SesiDanKelas } from '../features/kelas/SesiDanKelas'
import { KelolaSiswa } from '../features/kelola/KelolaSiswa'
import { Lainnya } from '../features/lainnya/Lainnya'
import { Eskalasi } from '../features/moderasi/Eskalasi'
import { Moderasi } from '../features/moderasi/Moderasi'
import { AnalisisStatistik } from '../features/riset/AnalisisStatistik'
import { DasborPeneliti } from '../features/riset/DasborPeneliti'
import { EksporData } from '../features/riset/EksporData'
import { ValidasiDanUsability } from '../features/riset/ValidasiDanUsability'
import { Disiapkan } from '../features/umum/Disiapkan'
import { TidakDitemukan } from '../features/umum/TidakDitemukan'
import { t, type KunciTeks } from '../teks'
import { CangkangPendamping } from './CangkangPendamping'

const sementara = (path: string, judul: KunciTeks): RouteObject => ({
  path,
  element: <Disiapkan judul={t(judul)} />,
})

export const rute: RouteObject[] = [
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
      sementara('kelola/konten', 'nav.konten'),
      sementara('kelola/pengguna', 'nav.pengguna'),
      sementara('notifikasi', 'nav.notifikasi'),
      sementara('akun', 'nav.akun'),
      { path: 'lainnya', element: <Lainnya /> },
      { path: '*', element: <TidakDitemukan /> },
    ],
  },
]

const basis = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export const router = createBrowserRouter(rute, { basename: basis })
