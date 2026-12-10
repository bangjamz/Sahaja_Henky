import { Chip, Dialog, Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useState } from 'react'
import { t, type KunciTeks } from '../../teks'

interface Gelembung {
  level: number
  kunci: KunciTeks
  kelasWarna: string
  ukuranKelas: string
}

const BARIS_ATAS: Gelembung[] = [
  { level: 5, kunci: 'beranda.emosi_senang', kelasWarna: 'bg-success text-on-primary', ukuranKelas: 'size-[76px]' },
  { level: 4, kunci: 'beranda.emosi_baik', kelasWarna: 'bg-primary-strong text-on-primary', ukuranKelas: 'size-[84px]' },
  { level: 3, kunci: 'beranda.emosi_biasa', kelasWarna: 'bg-secondary text-on-primary', ukuranKelas: 'size-[76px]' },
]

const BARIS_BAWAH: Gelembung[] = [
  { level: 2, kunci: 'beranda.emosi_kurang', kelasWarna: 'bg-accent text-text', ukuranKelas: 'size-[82px]' },
  { level: 1, kunci: 'beranda.emosi_berat', kelasWarna: 'bg-caution text-text', ukuranKelas: 'size-[78px]' },
]

const DAFTAR_CHIP: KunciTeks[] = [
  'beranda.chip_sekolah',
  'beranda.chip_teman',
  'beranda.chip_keluarga',
  'beranda.chip_kesehatan',
  'beranda.chip_medsos',
]

export function KlasterEmosi() {
  const [terpilih, setTerpilih] = useState<number>(4)
  const [terbuka, setTerbuka] = useState(false)
  const [chipAktif, setChipAktif] = useState<string[]>([t('beranda.chip_sekolah')])
  const [pesanStatus, setPesanStatus] = useState<string | null>(null)

  const toggleChip = (label: string) => {
    setChipAktif((prev) => (prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]))
  }

  const renderGelembung = (g: Gelembung) => {
    const aktif = terpilih === g.level
    return (
      <button
        key={g.level}
        type="button"
        onClick={() => {
          setTerpilih(g.level)
          setTerbuka(true)
        }}
        className={[
          'flex items-center justify-center rounded-pill p-2 text-center text-label leading-tight shadow-1 transition-transform active:scale-95',
          g.kelasWarna,
          g.ukuranKelas,
          aktif ? 'ring-2 ring-text ring-offset-2 ring-offset-surface' : '',
        ].join(' ')}
      >
        {t(g.kunci)}
      </button>
    )
  }

  return (
    <Kartu className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-body-strong text-text">{t('beranda.emosi_judul')}</h2>
        <span className="text-label text-text-muted">{t('beranda.emosi_petunjuk')}</span>
      </div>

      {/* Klaster gelembung bulat serong ala Apple Watch: semua 5 pilihan utuh tanpa terpotong */}
      <div className="flex flex-col items-center py-1">
        <div className="flex items-center justify-center gap-3">{BARIS_ATAS.map(renderGelembung)}</div>
        <div className="-mt-2 flex items-center justify-center gap-4">{BARIS_BAWAH.map(renderGelembung)}</div>
      </div>

      {pesanStatus && <LabelStatus jenis="tersimpan_lokal" teks={pesanStatus} />}

      <Dialog
        terbuka={terbuka}
        onUbahTerbuka={setTerbuka}
        judul={t('beranda.emosi_dialog_judul')}
        bentuk="bawah"
        labelTutup={t('umum.tutup')}
      >
        <div className="flex flex-col gap-4">
          <p className="text-small text-text-muted">{t('beranda.emosi_dialog_ket')}</p>
          <div className="flex flex-wrap gap-2">
            {DAFTAR_CHIP.map((kunci) => {
              const label = t(kunci)
              return (
                <Chip
                  key={kunci}
                  terpilih={chipAktif.includes(label)}
                  onClick={() => toggleChip(label)}
                >
                  {label}
                </Chip>
              )
            })}
          </div>
          <div className="flex flex-col gap-2">
            <Tombol
              onClick={() => {
                setPesanStatus(t('beranda.emosi_tersimpan'))
                setTerbuka(false)
              }}
            >
              {t('beranda.emosi_simpan')}
            </Tombol>
            <Tombol
              varian="kedua"
              onClick={() => {
                setPesanStatus(t('beranda.bicara_terkirim'))
                setTerbuka(false)
              }}
            >
              {t('beranda.bicara_guru')}
            </Tombol>
          </div>
        </div>
      </Dialog>
    </Kartu>
  )
}
