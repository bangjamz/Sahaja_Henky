import { Isian, Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useState } from 'react'
import { t } from '../../teks'

export function LogbookObservasi() {
  const [sesi, setSesi] = useState('3')
  const [fidelity, setFidelity] = useState('94')
  const [catatan, setCatatan] = useState('')
  const [tersimpan, setTersimpan] = useState(false)

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-title text-text">{t('nav.logbook')}</h1>
        <p className="mt-1 text-small text-text-muted">
          Formulir Observasi Keterlaksanaan (L13) dan Logbook Fasilitator (L14) untuk bahan Tabel 4.24.
        </p>
      </div>

      <Kartu className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-3 tablet:grid-cols-2">
          <Isian label="Nomor Sesi (1 sampai 8)" value={sesi} onChange={(e) => setSesi(e.target.value)} inputMode="numeric" />
          <Isian label="Skor Keterlaksanaan L13 (%)" value={fidelity} onChange={(e) => setFidelity(e.target.value)} inputMode="numeric" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="catatan-logbook" className="text-label text-text">
            Catatan Logbook Fasilitator (L14): kendala lapangan dan solusi
          </label>
          <textarea
            id="catatan-logbook"
            rows={3}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Catat dinamika kelas, kendala sinyal, atau pertanyaan siswa..."
            className="w-full rounded-input border border-border bg-bg p-3 text-body text-text"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Tombol onClick={() => setTersimpan(true)}>Simpan L13 dan L14</Tombol>
          {tersimpan && <LabelStatus jenis="terkirim" teks="Logbook dan skor fidelity sesi tersimpan [CONTOH]." />}
        </div>
      </Kartu>
    </div>
  )
}
