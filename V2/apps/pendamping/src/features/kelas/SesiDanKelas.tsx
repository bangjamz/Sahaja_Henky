import { headerAuthStaf } from '../auth/authStore'
import { Kartu, Tombol } from '@sahaja/ui'
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { t } from '../../teks'

interface DataSesiProyektor {
  session_number: number
  title: string
  summary: string
  body_html: string
  steps: string[]
}

const LANGKAH_DEFAULT = [
  '1. Buka (10 menit): Cek perasaan dan ulasan tugas',
  '2. Pahami (25 menit): Story Cards dan penjelasan inti',
  '3. Latih (25 menit): Fakta/Mitos dan Chat-Story CBT',
  '4. Bahas (15 menit): Diskusi pemantik kelas',
  '5. Cek dan Renung (10 menit): Kuis 5 soal dan refleksi',
  '6. Bawa Pulang (5 menit): Rangkuman dan Kartu Keluarga',
]

export function SesiDanKelas() {
  const [sesiNo, setSesiNo] = useState(3)
  const [konten, setKonten] = useState<DataSesiProyektor | null>(null)
  const [aktif, setAktif] = useState(1)
  const [proyektorPenuh, setProyektorPenuh] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    let batal = false
    async function ambil() {
      try {
        const res = await fetch(`/api/konten/sesi/${sesiNo}`, { headers: headerAuthStaf() })
        if (!batal && res.ok) {
          setKonten((await res.json()) as DataSesiProyektor)
        }
      } catch {
        // Gunakan default lokal jika jaringan sedang lambat.
      }
    }
    void ambil()
    return () => {
      batal = true
    }
  }, [sesiNo])

  const daftarLangkah = konten?.steps && konten.steps.length > 0 ? konten.steps : LANGKAH_DEFAULT
  const judulSesi = konten?.title ?? `Sesi ${sesiNo}: Bagaimana IMS Menular`

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
        setIsFullscreen(true)
      } else {
        await document.exitFullscreen()
        setIsFullscreen(false)
      }
    } catch {
      // Abaikan jika browser membatasi Fullscreen API.
    }
  }

  async function tutupProyektor() {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen()
      } catch {
        // Abaikan
      }
    }
    setIsFullscreen(false)
    setProyektorPenuh(false)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-title text-text">{t('nav.sesi')}</h1>
          <p className="mt-1 text-small text-text-muted">
            Kendali Mode Kelas 90 menit (L17) dan Layar Proyektor 16:9 Fullscreen anonim untuk
            ditembak ke proyektor kelas.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={sesiNo}
            onChange={(e) => {
              setSesiNo(Number(e.target.value))
              setAktif(0)
            }}
            className="min-h-touch rounded-button border border-border bg-surface px-3 text-small font-semibold text-text"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>
                Pilih Sesi {n}
              </option>
            ))}
          </select>
          <Tombol onClick={() => setProyektorPenuh(true)}>
            <Maximize2 aria-hidden className="mr-1.5 size-4" />
            Buka Layar Proyektor 16:9
          </Tombol>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-2">
        <Kartu className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-heading text-text">
              Sesi {sesiNo}: {judulSesi}
            </h2>
            <span className="rounded-pill bg-secondary-soft px-3 py-1 text-label font-semibold text-secondary">
              Kode Gabung: 4829
            </span>
          </div>
          <p className="text-small text-text-muted">
            {konten?.summary ?? 'Hadir: 28 dari 30 siswa (2 dicatat manual tanpa HP) [CONTOH].'}
          </p>
          <div className="flex flex-col gap-2">
            {daftarLangkah.map((nama, idx) => (
              <button
                key={nama}
                type="button"
                onClick={() => setAktif(idx)}
                className={[
                  'min-h-touch rounded-button border px-3 py-2 text-left text-small font-semibold transition',
                  aktif === idx
                    ? 'border-[#1E40AF] bg-[#EFF6FF] text-[#1E40AF]'
                    : 'border-border bg-surface text-text hover:bg-bg',
                ].join(' ')}
              >
                {nama}
              </button>
            ))}
          </div>
        </Kartu>

        <Kartu className="flex min-w-0 flex-col gap-3">
          <h2 className="text-heading text-text">Ringkasan Kehadiran Kelasku</h2>
          <div className="w-full overflow-x-auto">
            <table className="w-full border-collapse text-left text-small">
              <thead>
                <tr className="bg-[#F2F2F2] text-text">
                  <th className="border border-border px-3 py-2.5 whitespace-nowrap">
                    Nama Samaran
                  </th>
                  <th className="border border-border px-3 py-2.5 whitespace-nowrap">Pretest</th>
                  <th className="border border-border px-3 py-2.5 whitespace-nowrap">
                    Sesi Tuntas
                  </th>
                  <th className="border border-border px-3 py-2.5 whitespace-nowrap">Kehadiran</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-border px-3 py-2.5 font-semibold">BintangDemo</td>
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
        </Kartu>
      </div>

      {/* OVERLAY LAYAR PROYEKTOR 16:9 FULLSCREEN ASLI */}
      {proyektorPenuh && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Layar Proyektor 16:9 SAHAJA"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 p-4 text-white"
        >
          <div className="flex aspect-video max-h-[92vh] w-full max-w-[1440px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 p-8 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-teal-500 px-3 py-1 text-sm font-extrabold tracking-wide text-slate-950">
                  SAHAJA · SESI {sesiNo}
                </span>
                <span className="text-lg font-bold text-white/95">{judulSesi}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-400/20 px-4 py-1.5 text-base font-bold text-amber-300">
                  Kode Gabung: 4829
                </span>
                <button
                  type="button"
                  onClick={() => void toggleFullscreen()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-sm font-semibold hover:bg-white/20"
                >
                  {isFullscreen ? (
                    <Minimize2 className="size-4" />
                  ) : (
                    <Maximize2 className="size-4" />
                  )}
                  {isFullscreen ? 'Keluar Fullscreen' : 'Layar Penuh'}
                </button>
                <button
                  type="button"
                  onClick={() => void tutupProyektor()}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-2 text-sm font-semibold hover:bg-white/25"
                >
                  <X className="size-4" /> Tutup
                </button>
              </div>
            </div>

            <div className="my-auto flex flex-col gap-5 py-6">
              <span className="text-sm font-bold tracking-widest text-teal-300 uppercase">
                Langkah {aktif + 1} dari {daftarLangkah.length} (Mode Kelas Anonim)
              </span>
              <h2 className="text-3xl font-extrabold leading-tight text-white desktop:text-5xl">
                {daftarLangkah[aktif]}
              </h2>
              {konten?.body_html && aktif === 1 ? (
                <div
                  className="max-h-64 overflow-y-auto rounded-xl bg-white/10 p-5 text-lg leading-relaxed text-white/90 [&_img]:max-h-40 [&_img]:rounded-lg [&_ul]:list-disc [&_ul]:pl-6"
                  dangerouslySetInnerHTML={{ __html: konten.body_html }}
                />
              ) : (
                <p className="max-w-4xl text-xl text-slate-200">
                  {konten?.summary ??
                    'Ikuti panduan langkah pada layar bersama fasilitator kelas. Semua jawaban tampil secara anonim tanpa nama siswa.'}
                </p>
              )}
              <div className="rounded-xl border border-teal-400/30 bg-teal-900/40 px-5 py-3 text-base text-teal-100">
                Hasil jajak pendapat anonim kelas (tanpa identitas siswa): <strong>86%</strong>{' '}
                memilih Mitos · <strong>14%</strong> memilih Fakta [CONTOH]
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/15 pt-4">
              <button
                type="button"
                disabled={aktif === 0}
                onClick={() => setAktif((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold disabled:opacity-40"
              >
                <ChevronLeft className="size-4" /> Langkah Sebelumnya
              </button>
              <div className="flex gap-2">
                {daftarLangkah.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAktif(idx)}
                    aria-label={`Langkah ${idx + 1}`}
                    className={[
                      'h-2.5 rounded-full transition-all',
                      idx === aktif ? 'w-10 bg-teal-400' : 'w-2.5 bg-white/30',
                    ].join(' ')}
                  />
                ))}
              </div>
              <button
                type="button"
                disabled={aktif >= daftarLangkah.length - 1}
                onClick={() => setAktif((i) => Math.min(daftarLangkah.length - 1, i + 1))}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-40"
              >
                Langkah Berikutnya <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
