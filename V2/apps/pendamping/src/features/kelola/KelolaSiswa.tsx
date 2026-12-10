import { Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useState } from 'react'
import { t } from '../../teks'

export function KelolaSiswa() {
  const [pesan, setPesan] = useState<string | null>(null)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-title text-text">{t('nav.siswa')}</h1>
          <p className="mt-1 text-small text-text-muted">
            Kode aktivasi hanya dibuat setelah persetujuan orang tua tertulis (L02) dicentang.
          </p>
        </div>
        <Tombol onClick={() => setPesan('[CONTOH] Kartu kode aktivasi kelas 8A siap dicetak (8 kartu per A4).')}>
          Cetak Kartu Kode (PDF)
        </Tombol>
      </div>

      {pesan && <LabelStatus jenis="terkirim" teks={pesan} />}

      <Kartu className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-small">
          <thead>
            <tr className="bg-bg text-text">
              <th className="border border-border px-3 py-2">Kode Responden</th>
              <th className="border border-border px-3 py-2">Nama Samaran</th>
              <th className="border border-border px-3 py-2">Consent Orang Tua (L02)</th>
              <th className="border border-border px-3 py-2">Assent (L03)</th>
              <th className="border border-border px-3 py-2">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-border px-3 py-2 font-semibold">E1-001</td>
              <td className="border border-border px-3 py-2">Bintang27</td>
              <td className="border border-border px-3 py-2 text-success-strong">Tercatat</td>
              <td className="border border-border px-3 py-2 text-success-strong">Setuju</td>
              <td className="border border-border px-3 py-2">
                <Tombol varian="teks" onClick={() => setPesan('PIN siswa E1-001 diatur ulang [CONTOH].')}>
                  Reset PIN
                </Tombol>
              </td>
            </tr>
            <tr>
              <td className="border border-border px-3 py-2 font-semibold">E1-002</td>
              <td className="border border-border px-3 py-2">PenyuBiru14</td>
              <td className="border border-border px-3 py-2 text-success-strong">Tercatat</td>
              <td className="border border-border px-3 py-2 text-success-strong">Setuju</td>
              <td className="border border-border px-3 py-2">
                <Tombol varian="teks" onClick={() => setPesan('PIN siswa E1-002 diatur ulang [CONTOH].')}>
                  Reset PIN
                </Tombol>
              </td>
            </tr>
          </tbody>
        </table>
      </Kartu>
    </div>
  )
}
