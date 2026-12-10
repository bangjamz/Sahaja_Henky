import { createBrowserRouter, type RouteObject } from 'react-router'
import { Aktivasi } from '../features/aktivasi/Aktivasi'
import { Aku } from '../features/aku/Aku'
import { Bantuan } from '../features/bantuan/Bantuan'
import { DetailSesi } from '../features/belajar/DetailSesi'
import { PetaBelajar } from '../features/belajar/PetaBelajar'
import { Beranda } from '../features/beranda/Beranda'
import { Forum } from '../features/forum/Forum'
import { Instrumen } from '../features/instrumen/Instrumen'
import { Katalog } from '../features/katalog/Katalog'
import { KatalogImersif } from '../features/katalog/KatalogImersif'
import { Disiapkan } from '../features/umum/Disiapkan'
import { TidakDitemukan } from '../features/umum/TidakDitemukan'
import { t, type KunciTeks } from '../teks'
import { CangkangSiswa } from './CangkangSiswa'

const sementara = (path: string, judul: KunciTeks): RouteObject => ({
  path,
  element: <Disiapkan judul={t(judul)} />,
})

// Katalog komponen hanya untuk pengembangan dan uji tampilan, tidak ikut ke build produksi.
const ruteKatalog: RouteObject[] = import.meta.env.DEV || import.meta.env.MODE === 'test'
  ? [{ path: '/katalog/imersif', element: <KatalogImersif /> }]
  : []
const ruteKatalogDalam: RouteObject[] = import.meta.env.DEV || import.meta.env.MODE === 'test'
  ? [{ path: 'katalog', element: <Katalog /> }]
  : []

export const rute: RouteObject[] = [
  {
    path: '/',
    element: <CangkangSiswa />,
    children: [
      { index: true, element: <Beranda /> },
      { path: 'belajar', element: <PetaBelajar /> },
      { path: 'forum', element: <Forum /> },
      { path: 'aku', element: <Aku /> },
      sementara('aku/jurnal', 'nav.jurnalku'),
      sementara('aku/lencana', 'nav.lencana'),
      sementara('aku/pengaturan', 'nav.pengaturan'),
      { path: 'bantuan', element: <Bantuan /> },
      sementara('notifikasi', 'nav.notifikasi'),
      ...ruteKatalogDalam,
      { path: '*', element: <TidakDitemukan /> },
    ],
  },
  { path: '/aktivasi', element: <Aktivasi /> },
  { path: '/kuesioner', element: <Instrumen /> },
  { path: '/belajar/sesi/:no', element: <DetailSesi /> },
  ...ruteKatalog,
]

const basis = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export const router = createBrowserRouter(rute, { basename: basis })
