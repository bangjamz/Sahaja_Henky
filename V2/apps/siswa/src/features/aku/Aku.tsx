import { Kartu } from '@sahaja/ui'
import { Award, Shield } from 'lucide-react'
import { Link } from 'react-router'
import { t } from '../../teks'

const LENCANA = ['Kenalan', 'Reproduksi', 'Penularan', 'Fakta', 'Keputusan', 'Forum', 'Info', 'Mandiri']

export function Aku() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-title text-text">{t('nav.aku')}</h1>

      <Kartu className="flex items-center gap-4 bg-primary-soft/50">
        <img src="/aset/maskot-haja.png" alt="Profil Bintang27" className="size-16 rounded-card object-cover" />
        <div className="flex-1">
          <h2 className="text-heading text-text">Bintang27</h2>
          <p className="text-small text-text-muted">Kelas 8A [CONTOH] · PIN Aktif</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Link
              to="/aktivasi"
              className="inline-flex min-h-touch items-center rounded-button border border-border bg-surface px-3 text-label text-primary-strong"
            >
              {t('aku.ganti_akun')}
            </Link>
            <Link
              to="/kuesioner"
              className="inline-flex min-h-touch items-center rounded-button bg-primary-strong px-3 text-label text-on-primary"
            >
              {t('aku.kenalan_awal')}
            </Link>
          </div>
        </div>
      </Kartu>

      <Kartu className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-primary-strong">
          <Award aria-hidden className="size-5" />
          <h2 className="text-body-strong text-text">{t('aku.lencana_judul')}</h2>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {LENCANA.map((nama, idx) => (
            <div
              key={nama}
              className={[
                'rounded-input border p-2 text-center text-label',
                idx < 2 ? 'border-accent bg-caution-soft text-text' : 'border-border bg-bg text-text-muted',
              ].join(' ')}
            >
              {nama}
            </div>
          ))}
        </div>
      </Kartu>

      <Kartu className="flex items-start gap-3">
        <Shield aria-hidden className="mt-0.5 size-5 shrink-0 text-primary-strong" />
        <div>
          <h2 className="text-body-strong text-text">{t('aku.sertifikat_judul')}</h2>
          <p className="mt-1 text-small text-text-muted">{t('aku.sertifikat_ket')}</p>
        </div>
      </Kartu>
    </div>
  )
}
