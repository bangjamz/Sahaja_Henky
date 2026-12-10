import { Kartu, Tombol } from '@sahaja/ui'
import { useState } from 'react'
import { t } from '../../teks'

const LANGKAH_L17 = [
  '1. Buka (10 menit): Cek perasaan dan ulasan tugas',
  '2. Pahami (25 menit): Story Cards dan penjelasan inti',
  '3. Latih (25 menit): Fakta/Mitos dan Chat-Story CBT',
  '4. Bahas (15 menit): Diskusi pemantik kelas',
  '5. Cek dan Renung (10 menit): Kuis 5 soal dan refleksi',
  '6. Bawa Pulang (5 menit): Rangkuman dan Kartu Keluarga',
]

export function SesiDanKelas() {
  const [aktif, setAktif] = useState(1)
  const [proyektor, setProyektor] = useState(false)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-title text-text">{t('nav.sesi')}</h1>
          <p className="mt-1 text-small text-text-muted">
            Kendali Mode Kelas 90 menit (L17) dengan kode gabung 4 angka dan Layar Proyektor anonim.
          </p>
        </div>
        <Tombol varian="kedua" onClick={() => setProyektor((p) => !p)}>
          {proyektor ? 'Tutup Layar Proyektor' : 'Tampilkan Layar Proyektor 16:9'}
        </Tombol>
      </div>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-2">
        <Kartu className="flex min-w-0 flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-heading text-text">Sesi 3: Bagaimana IMS Menular</h2>
            <span className="rounded-pill bg-secondary-soft px-3 py-1 text-label text-secondary">Kode: 4829</span>
          </div>
          <p className="text-small text-text-muted">Hadir: 28 dari 30 siswa (2 dicatat manual tanpa HP) [CONTOH].</p>
          <div className="flex flex-col gap-2">
            {LANGKAH_L17.map((nama, idx) => (
              <button
                key={nama}
                type="button"
                onClick={() => setAktif(idx)}
                className={[
                  'min-h-touch rounded-button border px-3 py-2 text-left text-small font-semibold',
                  aktif === idx
                    ? 'border-secondary bg-secondary-soft text-secondary'
                    : 'border-border bg-surface text-text',
                ].join(' ')}
              >
                {nama}
              </button>
            ))}
          </div>
        </Kartu>

        <Kartu className="flex min-w-0 flex-col gap-3">
          <h2 className="text-heading text-text">
            {proyektor ? 'Layar Kelas Proyektor (16:9, Anonim)' : 'Ringkasan Kehadiran Kelasku'}
          </h2>
          {proyektor ? (
            <div className="flex flex-col gap-4 rounded-card border-2 border-secondary bg-surface p-6">
              <div className="flex justify-between text-label text-primary-strong">
                <span>SAHAJA · Sesi 3</span>
                <span>Kode Gabung: 4829</span>
              </div>
              <p className="text-title text-text">{LANGKAH_L17[aktif]}</p>
              <p className="text-small text-text-muted">
                Hasil gabungan anonim kelas (tanpa nama siswa): 86% menjawab Mitos, 14% menjawab Fakta [CONTOH].
              </p>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full border-collapse text-left text-small">
                <thead>
                  <tr className="bg-[#F2F2F2] text-text">
                    <th className="border border-border px-3 py-2.5 whitespace-nowrap">Nama Samaran</th>
                    <th className="border border-border px-3 py-2.5 whitespace-nowrap">Pretest</th>
                    <th className="border border-border px-3 py-2.5 whitespace-nowrap">Sesi Tuntas</th>
                    <th className="border border-border px-3 py-2.5 whitespace-nowrap">Kehadiran</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-border px-3 py-2.5 font-semibold">Bintang27</td>
                    <td className="border border-border px-3 py-2.5">Selesai</td>
                    <td className="border border-border px-3 py-2.5">2 dari 8</td>
                    <td className="border border-border px-3 py-2.5">Aplikasi</td>
                  </tr>
                  <tr>
                    <td className="border border-border px-3 py-2.5 font-semibold">PenyuBiru14</td>
                    <td className="border border-border px-3 py-2.5">Selesai</td>
                    <td className="border border-border px-3 py-2.5">2 dari 8</td>
                    <td className="border border-border px-3 py-2.5">Manual (tanpa HP)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </Kartu>
      </div>
    </div>
  )
}
