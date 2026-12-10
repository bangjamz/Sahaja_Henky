import { Imersif, Isian, Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { t } from '../../teks'

const KARTU_ASSENT = [
  { judul: 'Apa itu SAHAJA?', isi: 'SAHAJA adalah teman belajar 8 minggu yang seru tentang kesehatan remaja.' },
  { judul: 'Datamu aman', isi: 'Semua aktivitasmu memakai nama samaran, bukan nama asli. Hanya kode rahasia yang tercatat.' },
  { judul: 'Boleh berhenti kapan saja', isi: 'Keikutsertaanmu sukarela dan tidak memengaruhi nilai rapor sekolah.' },
  { judul: 'Keselamatanmu utama', isi: 'Bila tulisanmu menunjukkan kamu dalam bahaya, guru BK akan dibantu untuk menghubungimu dengan aman.' },
]

const NAMA_CONTOH = ['Bintang27', 'PenyuBiru14', 'KancilCeria8', 'OmbakTenang5', 'JalakPati19']

export function Aktivasi() {
  const navigate = useNavigate()
  const [tahap, setTahap] = useState<'kode' | 'assent' | 'profil'>('kode')
  const [kode, setKode] = useState('')
  const [galatKode, setGalatKode] = useState<string | undefined>(undefined)
  const [setuju, setSetuju] = useState(false)
  const [namaIdx, setNamaIdx] = useState(0)
  const [pin, setPin] = useState('')

  const cekKode = () => {
    if (kode.trim().length < 6) {
      setGalatKode(t('katalog.isian_galat'))
      return
    }
    setGalatKode(undefined)
    setTahap('assent')
  }

  const langkahNo = tahap === 'kode' ? 1 : tahap === 'assent' ? 2 : 3

  return (
    <Imersif
      lebar="kuesioner"
      progres={{ sekarang: langkahNo, total: 3, label: `Langkah ${langkahNo} dari 3` }}
      keluar={{ label: t('umum.keluar'), onKlik: () => navigate('/') }}
    >
      {tahap === 'kode' && (
        <Kartu className="flex flex-col gap-4">
          <div className="flex justify-center gap-3">
            <img src="/aset/maskot-saja.png" alt="Saja" className="size-20 rounded-card object-cover" />
            <img src="/aset/maskot-haja.png" alt="Haja" className="size-20 rounded-card object-cover" />
          </div>
          <h1 className="text-center text-title text-text">{t('aktivasi.judul')}</h1>
          <Isian
            label={t('katalog.isian_label')}
            bantuan={t('katalog.isian_bantuan')}
            galat={galatKode}
            value={kode}
            onChange={(e) => setKode(e.target.value.toUpperCase())}
            maxLength={6}
            placeholder="SHJ8A1"
          />
          <Tombol onClick={cekKode}>{t('umum.lanjut')}</Tombol>
        </Kartu>
      )}

      {tahap === 'assent' && (
        <Kartu className="flex flex-col gap-4">
          <h1 className="text-title text-text">{t('aktivasi.assent_judul')}</h1>
          <div className="flex flex-col gap-2.5">
            {KARTU_ASSENT.map((k) => (
              <div key={k.judul} className="rounded-input border border-border bg-bg p-3">
                <h2 className="text-body-strong text-text">{k.judul}</h2>
                <p className="mt-0.5 text-small text-text-muted">{k.isi}</p>
              </div>
            ))}
          </div>
          <label className="flex cursor-pointer items-start gap-2.5 text-small text-text">
            <input
              type="checkbox"
              checked={setuju}
              onChange={(e) => setSetuju(e.target.checked)}
              className="mt-1 size-5 accent-primary-strong"
            />
            <span>{t('aktivasi.assent_centang')}</span>
          </label>
          <Tombol disabled={!setuju} onClick={() => setTahap('profil')}>
            {t('umum.lanjut')}
          </Tombol>
        </Kartu>
      )}

      {tahap === 'profil' && (
        <Kartu className="flex flex-col gap-4">
          <h1 className="text-title text-text">{t('aktivasi.profil_judul')}</h1>
          <LabelStatus jenis="menunggu" teks={t('aktivasi.peringatan_nama')} />
          <div className="flex items-center justify-between rounded-input border border-border bg-bg px-4 py-3">
            <div>
              <p className="text-label text-text-muted">{t('aktivasi.nama_label')}</p>
              <p className="text-heading text-text">{NAMA_CONTOH[namaIdx]}</p>
            </div>
            <Tombol varian="kedua" onClick={() => setNamaIdx((i) => (i + 1) % NAMA_CONTOH.length)}>
              {t('aktivasi.acak_nama')}
            </Tombol>
          </div>
          <Isian
            label={t('aktivasi.pin_label')}
            bantuan={t('aktivasi.pin_bantuan')}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            inputMode="numeric"
            type="password"
            placeholder="1234"
          />
          <Tombol disabled={pin.length < 4} onClick={() => navigate('/kuesioner')}>
            {t('aktivasi.mulai_kenalan')}
          </Tombol>
        </Kartu>
      )}
    </Imersif>
  )
}
