import { Kartu } from '@sahaja/ui'
import { Sparkles } from 'lucide-react'
import { t } from '../../teks'

interface CincinProps {
  nilai: number
  maks: number
  label: string
  warnaKelas: string
}

function Cincin({ nilai, maks, label, warnaKelas }: CincinProps) {
  const r = 18
  const keliling = 2 * Math.PI * r
  const rasio = maks > 0 ? Math.min(1, nilai / maks) : 0
  const offset = keliling * (1 - rasio)

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r={r} className="fill-none stroke-border" strokeWidth="5.5" />
        <circle
          cx="24"
          cy="24"
          r={r}
          className={`fill-none ${warnaKelas}`}
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeDasharray={keliling.toFixed(1)}
          strokeDashoffset={offset.toFixed(1)}
          transform="rotate(-90 24 24)"
        />
        <text
          x="24"
          y="27.5"
          textAnchor="middle"
          className="fill-text text-[11px] font-bold"
        >
          {nilai}/{maks}
        </text>
      </svg>
      <span className="text-label text-text-muted">{label}</span>
    </div>
  )
}

export function TigaLingkaran() {
  return (
    <Kartu className="flex flex-col justify-between gap-3 bg-primary-soft/45">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-primary-strong">
          <Sparkles aria-hidden className="size-4" />
          <h2 className="text-body-strong text-text">{t('beranda.lingkaran_judul')}</h2>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1">
        <Cincin nilai={3} maks={4} label={t('beranda.lingkaran_belajar')} warnaKelas="stroke-primary" />
        <Cincin nilai={1} maks={2} label={t('beranda.lingkaran_berlatih')} warnaKelas="stroke-secondary" />
        <Cincin nilai={2} maks={3} label={t('beranda.lingkaran_merenung')} warnaKelas="stroke-accent" />
      </div>
      <p className="text-small text-text-muted">{t('beranda.lingkaran_privat')}</p>
    </Kartu>
  )
}
