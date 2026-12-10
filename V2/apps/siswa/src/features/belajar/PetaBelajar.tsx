import { Kartu } from '@sahaja/ui'
import { CheckCircle2, PlayCircle, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { t, type KunciTeks } from '../../teks'

interface SesiItem {
  no: number
  kunci: KunciTeks
  status: 'selesai' | 'aktif' | 'siap'
}

const DAFTAR_SESI: SesiItem[] = [
  { no: 1, kunci: 'peta.s1', status: 'selesai' },
  { no: 2, kunci: 'peta.s2', status: 'selesai' },
  { no: 3, kunci: 'peta.s3', status: 'aktif' },
  { no: 4, kunci: 'peta.s4', status: 'siap' },
  { no: 5, kunci: 'peta.s5', status: 'siap' },
  { no: 6, kunci: 'peta.s6', status: 'siap' },
  { no: 7, kunci: 'peta.s7', status: 'siap' },
  { no: 8, kunci: 'peta.s8', status: 'siap' },
]

export function PetaBelajar() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-title text-text">{t('nav.belajar')}</h1>
        <p className="mt-1 text-small text-text-muted">
          Pilih sesi di bawah ini untuk langsung mulai belajar bersama Saja dan Haja.
        </p>
      </div>

      <ol className="flex flex-col gap-3">
        {DAFTAR_SESI.map((s) => {
          const statusLabel =
            s.status === 'selesai'
              ? 'Sudah tuntas'
              : s.status === 'aktif'
                ? 'Direkomendasikan sekarang'
                : 'Siap dipelajari'

          return (
            <li key={s.no}>
              <Link to={`/belajar/sesi/${s.no}`} className="block">
                <Kartu
                  className={[
                    'flex items-center gap-3.5 transition hover:border-primary-strong',
                    s.status === 'aktif' ? 'border-primary-strong bg-primary-soft/50' : '',
                  ].join(' ')}
                >
                  <div
                    className={[
                      'flex size-12 shrink-0 items-center justify-center rounded-button font-bold',
                      s.status === 'selesai'
                        ? 'bg-success text-on-primary'
                        : s.status === 'aktif'
                          ? 'bg-primary-strong text-on-primary'
                          : 'bg-bg text-primary-strong',
                    ].join(' ')}
                  >
                    {s.status === 'selesai' ? (
                      <CheckCircle2 aria-hidden className="size-6" />
                    ) : s.status === 'aktif' ? (
                      <Sparkles aria-hidden className="size-5" />
                    ) : (
                      <PlayCircle aria-hidden className="size-6" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-label font-semibold text-primary-strong">Sesi {s.no}</span>
                    <h2 className="text-body-strong text-text">{t(s.kunci)}</h2>
                    <p className="text-small text-text-muted">{statusLabel}</p>
                  </div>
                  <span className="inline-flex min-h-touch shrink-0 items-center rounded-button bg-primary-strong px-3.5 text-label font-semibold text-on-primary">
                    Buka
                  </span>
                </Kartu>
              </Link>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
