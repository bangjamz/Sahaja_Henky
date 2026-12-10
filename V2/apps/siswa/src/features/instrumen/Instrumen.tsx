import { Imersif, Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { t } from '../../teks'

interface ButirContoh {
  id: string
  bagian: string
  teks: string
  opsi: string[]
}

// Butir [CONTOH] sementara sampai L05 verbatim 27 STD-KQ dan 10 Sikap diaktifkan pasca keputusan D1 dan D5.
// Aturan ketat penelitian dipertahankan: 1 butir per layar, tanpa tombol kembali, tanpa skor ke siswa.
const BUTIR_CONTOH: ButirContoh[] = [
  {
    id: 'pg01',
    bagian: 'Bagian B · Info Singkat',
    teks: '[CONTOH] Infeksi Menular Seksual (IMS) bisa muncul tanpa gejala yang langsung terasa oleh tubuh.',
    opsi: ['Benar', 'Salah', 'Tidak tahu'],
  },
  {
    id: 'pg02',
    bagian: 'Bagian B · Info Singkat',
    teks: '[CONTOH] Berjabat tangan dan belajar di satu meja yang sama dapat menularkan IMS.',
    opsi: ['Benar', 'Salah', 'Tidak tahu'],
  },
  {
    id: 'sk01',
    bagian: 'Bagian C · Pendapatmu',
    teks: '[CONTOH] Aku merasa penting mengetahui cara menjaga kesehatan diri sejak SMP.',
    opsi: ['Sangat tidak setuju', 'Tidak setuju', 'Ragu-ragu', 'Setuju', 'Sangat setuju'],
  },
]

export function Instrumen() {
  const navigate = useNavigate()
  const [indeks, setIndeks] = useState(0)
  const [pilihan, setPilihan] = useState<string | null>(null)
  const [jawaban, setJawaban] = useState<Record<string, string | null>>({})

  const selesai = indeks >= BUTIR_CONTOH.length
  const butir = BUTIR_CONTOH[indeks]

  const lanjut = (lewati: boolean) => {
    if (!butir) return
    const baru = { ...jawaban, [butir.id]: lewati ? null : pilihan }
    setJawaban(baru)
    setPilihan(null)
    if (indeks + 1 >= BUTIR_CONTOH.length) {
      try {
        localStorage.setItem(
          'sahaja.antrean.kuesioner',
          JSON.stringify({ client_id: `kues-${Date.now()}`, jawaban: baru, waktu: new Date().toISOString() }),
        )
      } catch {
        // Abaikan bila penyimpanan lokal penuh.
      }
    }
    setIndeks((i) => i + 1)
  }

  return (
    <Imersif
      lebar="kuesioner"
      progres={{
        sekarang: Math.min(indeks + 1, BUTIR_CONTOH.length),
        total: BUTIR_CONTOH.length,
        label: selesai
          ? t('kuesioner.selesai_judul')
          : t('katalog.imersif_progres', { n: indeks + 1, total: BUTIR_CONTOH.length }),
      }}
      keluar={{ label: t('umum.keluar'), onKlik: () => navigate('/') }}
    >
      {selesai ? (
        <Kartu className="flex flex-col items-center gap-4 text-center">
          <div className="flex gap-3">
            <img src="/aset/maskot-saja.png" alt="Saja" className="size-20 rounded-card object-cover" />
            <img src="/aset/maskot-haja.png" alt="Haja" className="size-20 rounded-card object-cover" />
          </div>
          <LabelStatus jenis="tersimpan_lokal" teks={t('umum.tersimpan_lokal')} />
          <h1 className="text-title text-text">{t('kuesioner.selesai_judul')}</h1>
          <p className="text-small text-text-muted">{t('kuesioner.selesai_ket')}</p>
          <Tombol onClick={() => navigate('/')}>{t('kuesioner.ke_beranda')}</Tombol>
        </Kartu>
      ) : (
        <Kartu className="flex flex-col gap-4">
          <span className="w-fit rounded-pill bg-primary-soft px-3 py-1 text-label text-primary-strong">
            {butir?.bagian}
          </span>
          <h1 className="text-heading text-text">{butir?.teks}</h1>
          <div className="flex flex-col gap-2">
            {butir?.opsi.map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => setPilihan(op)}
                className={[
                  'min-h-touch w-full rounded-button border px-4 py-3 text-left text-body-strong transition-colors',
                  pilihan === op
                    ? 'border-primary-strong bg-primary-soft text-primary-strong'
                    : 'border-border bg-surface text-text hover:bg-bg',
                ].join(' ')}
              >
                {op}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-2 pt-2">
            <Tombol varian="teks" onClick={() => lanjut(true)}>
              {t('umum.lewati')}
            </Tombol>
            <Tombol disabled={pilihan === null} onClick={() => lanjut(false)}>
              {t('umum.lanjut')}
            </Tombol>
          </div>
          <p className="text-center text-small text-text-muted">{t('kuesioner.catatan_aturan')}</p>
        </Kartu>
      )}
    </Imersif>
  )
}
