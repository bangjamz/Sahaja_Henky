import { Ruang } from '../features/riset/Ruang'
import { createBrowserRouter, type RouteObject } from 'react-router'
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
      { path: 'kelola/konten', element: <KelolaKonten /> },
      { path: 'kelola/pengguna', element: <KelolaPengguna /> },
      { path: 'bantuan', element: <BantuanDanPanduan /> },
      sementara('notifikasi', 'nav.notifikasi'),
      { path: 'akun', element: <AkunDanMasuk modeAwal="masuk" /> },
      { path: 'masuk', element: <AkunDanMasuk modeAwal="masuk" /> },
      { path: 'lupa-sandi', element: <AkunDanMasuk modeAwal="lupa" /> },
      { path: 'reset-sandi', element: <AkunDanMasuk modeAwal="reset" /> },
      { path: 'lainnya', element: <Lainnya /> },
      { path: '*', element: <TidakDitemukan /> },
    ],
  },
]

rute.push({ path: '/peneliti', element: <Ruang /> }, { path: '/fasilitator', element: <Ruang /> })
const basis = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export const router = createBrowserRouter(rute, { basename: basis })
