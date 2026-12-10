import { Kartu } from '@sahaja/ui'
import { CheckCircle2, Lock, PlayCircle } from 'lucide-react'
import { Link } from 'react-router'
import { t, type KunciTeks } from '../../teks'

interface SesiItem {
  no: number
  fase: string
  kunci: KunciTeks
  status: 'selesai' | 'aktif' | 'terkunci'
}

const DAFTAR_SESI: SesiItem[] = [
  { no: 1, fase: 'Fase I', kunci: 'peta.s1', status: 'selesai' },
  { no: 2, fase: 'Fase II', kunci: 'peta.s2', status: 'selesai' },
  { no: 3, fase: 'Fase II', kunci: 'peta.s3', status: 'aktif' },
  { no: 4, fase: 'Fase II', kunci: 'peta.s4', status: 'terkunci' },
  { no: 5, fase: 'Fase II', kunci: 'peta.s5', status: 'terkunci' },
  { no: 6, fase: 'Fase III', kunci: 'peta.s6', status: 'terkunci' },
  { no: 7, fase: 'Fase IV', kunci: 'peta.s7', status: 'terkunci' },
  { no: 8, fase: 'Fase IV', kunci: 'peta.s8', status: 'terkunci' },
]

export function PetaBelajar() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-title text-text">{t('nav.belajar')}</h1>
        <p className="mt-1 text-small text-text-muted">{t('peta.subjudul')}</p>
      </div>

      <ol className="flex flex-col gap-3">
        {DAFTAR_SESI.map((s, idx) => {
          const geser = idx % 2 === 1 ? 'tablet:ml-8' : ''
          const statusLabel =
            s.status === 'selesai'
              ? t('peta.status_selesai')
              : s.status === 'aktif'
                ? t('peta.status_aktif')
                : t('peta.status_terkunci')

          return (
            <li key={s.no} className={geser}>
              <Kartu
                className={[
                  'flex items-center gap-3',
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
                        : 'bg-bg text-text-muted',
                  ].join(' ')}
                >
                  {s.status === 'selesai' ? (
                    <CheckCircle2 aria-hidden className="size-6" />
                  ) : s.status === 'aktif' ? (
                    <PlayCircle aria-hidden className="size-6" />
                  ) : (
                    <Lock aria-hidden className="size-5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-label text-text-muted">
                    Sesi {s.no} · {s.fase}
                  </span>
                  <h2 className="text-body-strong text-text">{t(s.kunci)}</h2>
                  <p className="text-small text-text-muted">{statusLabel}</p>
                </div>
                {s.status !== 'terkunci' && (
                  <Link
                    to={`/belajar/sesi/${s.no}`}
                    className="inline-flex min-h-touch items-center rounded-button bg-primary-strong px-3 text-label text-on-primary"
                  >
                    Buka
                  </Link>
                )}
              </Kartu>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
