import { Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useState } from 'react'
import { t } from '../../teks'

export function Eskalasi() {
  const [ditangani, setDitangani] = useState(false)

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-title text-text">{t('nav.eskalasi')}</h1>
        <p className="mt-1 text-small text-text-muted">
          Protokol keamanan tiga tingkat (L15) dan permintaan bicara Guru BK. Formulir insiden disimpan terpisah di skema rahasia.
        </p>
      </div>

      <Kartu className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-small">
          <thead>
            <tr className="bg-[#F2F2F2] text-text">
              <th className="border border-border px-3 py-2">Tingkat</th>
              <th className="border border-border px-3 py-2">Nama Samaran</th>
              <th className="border border-border px-3 py-2">Sumber</th>
              <th className="border border-border px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-border px-3 py-2 font-semibold text-danger">Merah (Darurat)</td>
              <td className="border border-border px-3 py-2">PenyuBiru14 [CONTOH]</td>
              <td className="border border-border px-3 py-2">Tombol Aku ingin bicara dengan guru</td>
              <td className="border border-border px-3 py-2">{ditangani ? 'Sudah ditindaklanjuti' : 'Respons hari yang sama'}</td>
            </tr>
            <tr>
              <td className="border border-border px-3 py-2 font-semibold text-caution">Kuning (Perlu tindak lanjut)</td>
              <td className="border border-border px-3 py-2">KancilCeria8 [CONTOH]</td>
              <td className="border border-border px-3 py-2">Deteksi kata kunci berbobot</td>
              <td className="border border-border px-3 py-2">Jadwalkan konseling</td>
            </tr>
          </tbody>
        </table>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Tombol onClick={() => setDitangani(true)}>Tandai Permintaan Merah Sudah Dihubungi</Tombol>
          {ditangani && <LabelStatus jenis="terkirim" teks="Catatan tindak lanjut tersimpan di log audit." />}
        </div>
      </Kartu>
    </div>
  )
}
