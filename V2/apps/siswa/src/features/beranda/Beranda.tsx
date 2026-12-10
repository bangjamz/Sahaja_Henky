import { Dialog, Isian, Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { ArrowRight, MessageCircle, Sparkles, Wind } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { t } from '../../teks'

const MOOD_LIST = [
  { id: 'senang', label: 'Senang', simbol: '😊', respon: 'Keren! Energi positifmu pas banget buat eksplorasi sesi hari ini.' },
  { id: 'santai', label: 'Santai', simbol: '😌', respon: 'Enak nih lagi tenang. Yuk lanjut belajar santai bareng Saja dan Haja.' },
  { id: 'bingung', label: 'Bingung', simbol: '🤔', respon: 'Wajar banget merasa bingung. Kalau ada yang bikin ragu, tanya saja di Forum ya.' },
  { id: 'lelah', label: 'Lelah', simbol: '😮‍💨', respon: 'Istirahat sebentar dulu boleh kok. Coba tarik napas 1 menit di bawah biar segar lagi.' },
] as const

export function Beranda() {
  const nama = localStorage.getItem('sahaja.siswa.nama') || 'Sahabat'
  const [maskot, setMaskot] = useState<'haja' | 'saja'>('haja')
  const [moodAktif, setMoodAktif] = useState<string | null>(null)
  const [napasAktif, setNapasAktif] = useState(false)
  const [dialogKelas, setDialogKelas] = useState(false)
  const [kodeKelas, setKodeKelas] = useState('')
  const [sudahGabung, setSudahGabung] = useState(false)

  const moodDipilih = MOOD_LIST.find((m) => m.id === moodAktif)

  return (
    <div className="flex flex-col gap-5">
      {/* 1. Sapaan Ringkas + Progres Bersih (Tanpa Ramai) */}
      <section className="flex items-center justify-between gap-4 rounded-card border border-border bg-surface p-5 shadow-1">
        <div className="min-w-0 flex-1">
          <p className="text-label font-semibold text-primary-strong">SAHAJA · Progres Belajarmu</p>
          <h1 className="mt-1 truncate text-title text-text">Hai, {nama}!</h1>
          <div className="mt-3 flex items-center gap-3">
            <div className="h-2.5 flex-1 overflow-hidden rounded-pill bg-bg">
              <div className="h-full w-3/8 rounded-pill bg-primary-strong transition-all" />
            </div>
            <span className="shrink-0 text-label font-semibold text-text-muted">2 dari 8 sesi</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMaskot((m) => (m === 'haja' ? 'saja' : 'haja'))}
          title="Ketuk untuk ganti teman belajar (Saja atau Haja)"
          className="shrink-0 rounded-card border-2 border-primary-soft p-0.5 transition-transform active:scale-95"
        >
          <img
            src={maskot === 'haja' ? '/aset/maskot-haja.png' : '/aset/maskot-saja.png'}
            alt={maskot === 'haja' ? 'Haja' : 'Saja'}
            className="size-16 rounded-card object-cover"
          />
        </button>
      </section>

      {/* 2. Satu Fokus Utama: Lanjutkan Sesi Berikutnya */}
      <section className="relative overflow-hidden rounded-card bg-primary-strong p-6 text-on-primary shadow-2">
        <img
          src="/aset/panggung-pesisir.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full object-cover opacity-20 mix-blend-luminosity"
        />
        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface/20 px-3 py-1 text-label font-semibold">
              <Sparkles aria-hidden className="size-3.5" />
              Sesi Berikutnya · ±15 Menit
            </span>
          </div>
          <div>
            <h2 className="text-title leading-snug">Sesi 3: Bagaimana IMS Menular</h2>
            <p className="mt-1.5 text-small text-on-primary/90">
              Pahami fakta penularan lewat cerita singkat, kartu Fakta atau Mitos, dan kuis ringan tanpa takut salah.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 pt-1">
            <Link
              to="/belajar/sesi/3"
              className="inline-flex min-h-touch w-full items-center justify-center gap-2 rounded-button bg-surface px-5 text-body-strong font-bold text-primary-strong shadow-1 transition hover:opacity-95"
            >
              <span>Mulai Sesi 3 Sekarang</span>
              <ArrowRight aria-hidden className="size-5" />
            </Link>
            <button
              type="button"
              onClick={() => setDialogKelas(true)}
              className="min-h-touch w-full rounded-button border border-on-primary/35 bg-surface/10 px-4 text-small font-semibold text-on-primary transition hover:bg-surface/20"
            >
              Sedang di kelas? Masukkan Kode Kelas
            </button>
          </div>
          {sudahGabung && (
            <LabelStatus jenis="terkirim" teks={t('beranda.gabung_sukses')} />
          )}
        </div>
      </section>

      {/* 3. Cek Suasana Hati (1 Baris Bersih dan Interaktif) */}
      <Kartu className="flex flex-col gap-3">
        <div>
          <h2 className="text-body-strong text-text">Gimana rasamu hari ini?</h2>
          <p className="text-small text-text-muted">Pilih satu yang paling pas dengan perasaanmu sekarang.</p>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {MOOD_LIST.map((item) => {
            const aktif = moodAktif === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMoodAktif(item.id)}
                className={[
                  'flex flex-col items-center justify-center gap-1 rounded-card border px-2 py-3 text-center transition',
                  aktif
                    ? 'border-primary-strong bg-primary-soft font-bold text-primary-strong'
                    : 'border-border bg-bg text-text hover:border-primary-strong/40',
                ].join(' ')}
              >
                <span className="text-xl" aria-hidden="true">{item.simbol}</span>
                <span className="text-label">{item.label}</span>
              </button>
            )
          })}
        </div>
        {moodDipilih && (
          <div className="rounded-input border border-border bg-bg px-3.5 py-2.5 text-small text-text">
            <strong>{maskot === 'haja' ? 'Haja' : 'Saja'}:</strong> {moodDipilih.respon}
          </div>
        )}
      </Kartu>

      {/* 4. Dua Pintasan Ringkas Sejajar */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setNapasAktif((a) => !a)}
          className="flex flex-col items-start gap-2 rounded-card border border-border bg-surface p-4 text-left shadow-1 transition hover:border-primary-strong/50"
        >
          <span className="inline-flex size-10 items-center justify-center rounded-button bg-caution-soft text-caution">
            <Wind aria-hidden className="size-5" />
          </span>
          <div>
            <p className="text-body-strong text-text">Jeda Napas</p>
            <p className="text-label text-text-muted">
              {napasAktif ? 'Tarik 4 dtk · Hembus 4 dtk' : 'Tenangkan pikiran 1 menit'}
            </p>
          </div>
        </button>

        <Link
          to="/forum"
          className="flex flex-col items-start gap-2 rounded-card border border-border bg-surface p-4 text-left shadow-1 transition hover:border-primary-strong/50"
        >
          <span className="inline-flex size-10 items-center justify-center rounded-button bg-secondary-soft text-secondary">
            <MessageCircle aria-hidden className="size-5" />
          </span>
          <div>
            <p className="text-body-strong text-text">Tanya Aman</p>
            <p className="text-label text-text-muted">Diskusi anonim bersama kelas</p>
          </div>
        </Link>
      </div>

      {/* Dialog Gabung Kode Kelas */}
      <Dialog
        terbuka={dialogKelas}
        onUbahTerbuka={setDialogKelas}
        judul={t('beranda.gabung_judul')}
        labelTutup={t('umum.tutup')}
        bentuk="bawah"
      >
        <div className="flex flex-col gap-3">
          <Isian
            label={t('beranda.gabung_label')}
            bantuan="Minta kode 4 angka yang ditampilkan fasilitator di kelas."
            value={kodeKelas}
            onChange={(e) => setKodeKelas(e.target.value.replace(/\D/g, '').slice(0, 4))}
            inputMode="numeric"
            placeholder="4829"
          />
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <Tombol varian="kedua" className="w-full justify-center" onClick={() => setDialogKelas(false)}>
              {t('umum.tutup')}
            </Tombol>
            <Tombol
              className="w-full justify-center"
              disabled={kodeKelas.trim().length < 4}
              onClick={() => {
                setSudahGabung(true)
                setDialogKelas(false)
              }}
            >
              {t('beranda.gabung_kirim')}
            </Tombol>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
