import { Dialog, Isian, Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { MessageSquare, Wind } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { t, type KunciTeks } from '../../teks'
import { KlasterEmosi } from './KlasterEmosi'
import { PanelMingguIni } from './PanelMingguIni'
import { TigaLingkaran } from './TigaLingkaran'

const KUTIPAN: KunciTeks[] = ['beranda.kutipan_1', 'beranda.kutipan_2', 'beranda.kutipan_3']

export function Beranda() {
  const [maskot, setMaskot] = useState<'haja' | 'saja'>('haja')
  const [indeksKutipan, setIndeksKutipan] = useState(0)
  const [napasAktif, setNapasAktif] = useState(false)
  const [dialogKelas, setDialogKelas] = useState(false)
  const [kodeKelas, setKodeKelas] = useState('')
  const [sudahGabung, setSudahGabung] = useState(false)

  const namaMaskot = maskot === 'haja' ? 'Haja' : 'Saja'
  const gantiMaskot = () => {
    setMaskot((m) => (m === 'haja' ? 'saja' : 'haja'))
    setIndeksKutipan((i) => (i + 1) % KUTIPAN.length)
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Companion Stage Header dengan duo maskot Saja dan Haja */}
      <section className="relative overflow-hidden rounded-card bg-primary-strong p-5 text-on-primary shadow-2">
        <img
          src="/aset/panggung-pesisir.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full object-cover opacity-25 mix-blend-luminosity"
        />
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div>
            <span className="inline-block rounded-pill bg-surface/20 px-3 py-1 text-label">
              {t('beranda.tahap_contoh')}
            </span>
            <h1 className="mt-2 text-title">
              {t('beranda.sapaan', { nama: localStorage.getItem('sahaja.siswa.nama') || 'Bintang27' })}
            </h1>
            <p className="mt-0.5 text-small text-on-primary/90">
              {t('beranda.ketuk_maskot', { maskot: namaMaskot })}
            </p>
          </div>
          <button
            type="button"
            onClick={gantiMaskot}
            aria-label={t('beranda.ketuk_maskot', { maskot: namaMaskot })}
            className="shrink-0 rounded-card border-2 border-on-primary/80 transition-transform active:scale-95"
          >
            <img
              src={maskot === 'haja' ? '/aset/maskot-haja.png' : '/aset/maskot-saja.png'}
              alt={namaMaskot}
              className="size-20 rounded-card object-cover"
            />
          </button>
        </div>
        <p className="relative z-10 mt-3 rounded-input bg-surface/15 px-3 py-2 text-small">
          {t(KUTIPAN[indeksKutipan] ?? 'beranda.kutipan_1')}
        </p>
      </section>

      {/* Kartu Misi Sesi Minggu Ini + Gabung Sesi Kelas (dosis variabel X) */}
      <Kartu className="flex flex-col gap-3 bg-secondary-soft/45">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-pill bg-secondary-soft px-3 py-1 text-label text-secondary">
            {t('beranda.misi_label')}
          </span>
        </div>
        <div>
          <h2 className="text-heading text-text">{t('beranda.misi_judul')}</h2>
          <p className="mt-1 text-small text-text-muted">{t('beranda.misi_ringkas')}</p>
        </div>
        <div className="grid grid-cols-6 gap-1.5" aria-hidden="true">
          <div className="h-2 rounded-pill bg-success" />
          <div className="h-2 rounded-pill bg-secondary" />
          <div className="h-2 rounded-pill bg-border" />
          <div className="h-2 rounded-pill bg-border" />
          <div className="h-2 rounded-pill bg-border" />
          <div className="h-2 rounded-pill bg-border" />
        </div>
        <div className="grid grid-cols-1 gap-2.5 tablet:grid-cols-2">
          <Link
            to="/belajar"
            className="inline-flex min-h-touch w-full items-center justify-center rounded-button bg-primary-strong px-4 text-center text-body-strong text-on-primary shadow-1"
          >
            {t('beranda.lanjut_sesi')}
          </Link>
          <Tombol varian="kedua" className="w-full justify-center" onClick={() => setDialogKelas(true)}>
            {t('beranda.gabung_kelas')}
          </Tombol>
        </div>
        {sudahGabung && <LabelStatus jenis="terkirim" teks={t('beranda.gabung_sukses')} />}
      </Kartu>

      {/* Bento 2 Kolom: Tiga Lingkaran + Jeda Tenang (Atur Napas) */}
      <div className="grid grid-cols-1 gap-3 tablet:grid-cols-2">
        <TigaLingkaran />
        <Kartu className="flex flex-col justify-between gap-3 bg-caution-soft/55">
          <div>
            <div className="flex items-center gap-1.5 text-caution">
              <Wind aria-hidden className="size-4" />
              <h2 className="text-body-strong text-text">{t('beranda.napas_judul')}</h2>
            </div>
            <p className="mt-1 text-small text-text-muted">
              {napasAktif ? t('beranda.napas_berjalan') : t('beranda.napas_ket')}
            </p>
          </div>
          <Tombol varian="kedua" onClick={() => setNapasAktif((a) => !a)}>
            {napasAktif ? t('beranda.napas_henti') : t('beranda.napas_mulai')}
          </Tombol>
        </Kartu>
      </div>

      {/* Klaster Gelembung Emosi serong ala Apple Watch */}
      <KlasterEmosi />

      {/* Pengumuman dari fasilitator */}
      <Kartu className="flex items-start gap-3">
        <MessageSquare aria-hidden className="mt-0.5 size-5 shrink-0 text-secondary" />
        <div>
          <h2 className="text-body-strong text-text">{t('beranda.dari_guru')}</h2>
          <p className="mt-1 text-small text-text-muted">{t('beranda.dari_guru_isi')}</p>
        </div>
      </Kartu>

      {/* Di bawah 1280 px panel konteks turun menjadi kartu di kolom isi (dokumen 02 bagian 3.3). */}
      <Kartu className="wide:hidden">
        <PanelMingguIni />
      </Kartu>

      <Dialog
        terbuka={dialogKelas}
        onUbahTerbuka={setDialogKelas}
        judul={t('beranda.gabung_judul')}
        bentuk="bawah"
        labelTutup={t('umum.tutup')}
      >
        <div className="flex flex-col gap-4">
          <p className="text-small text-text-muted">{t('beranda.gabung_petunjuk')}</p>
          <Isian
            label={t('beranda.gabung_label')}
            value={kodeKelas}
            onChange={(e) => setKodeKelas(e.target.value)}
            inputMode="numeric"
            maxLength={4}
            placeholder="4829"
          />
          <Tombol
            disabled={kodeKelas.trim().length < 4}
            onClick={() => {
              setSudahGabung(true)
              setDialogKelas(false)
            }}
          >
            {t('beranda.gabung_kirim')}
          </Tombol>
        </div>
      </Dialog>
    </div>
  )
}
