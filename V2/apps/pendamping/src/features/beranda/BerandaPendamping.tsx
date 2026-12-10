import { Kartu, LabelStatus } from '@sahaja/ui'
import { Link } from 'react-router'
import { t } from '../../teks'

export function BerandaPendamping() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-title text-text">{t('nav.beranda')}</h1>
          <p className="mt-1 text-small text-text-muted">
            Ringkasan operasional fasilitator, guru BK, dan peneliti program SAHAJA.
          </p>
        </div>
        <LabelStatus jenis="menunggu" teks={t('riset.penanda_contoh')} />
      </div>

      <div className="grid grid-cols-1 gap-3 tablet:grid-cols-2 desktop:grid-cols-4">
        <Kartu>
          <p className="text-label text-text-muted">Sesi Minggu Ini</p>
          <p className="mt-1 text-heading text-text">Sesi 3 (Kelas 8A)</p>
          <p className="text-small text-primary-strong">28 dari 30 siswa hadir</p>
        </Kartu>
        <Kartu>
          <p className="text-label text-text-muted">Antrean Moderasi</p>
          <p className="mt-1 text-title text-text">2</p>
          <p className="text-small text-text-muted">Menunggu persetujuan guru</p>
        </Kartu>
        <Kartu>
          <p className="text-label text-text-muted">Eskalasi Aktif (L15)</p>
          <p className="mt-1 text-title text-danger">1</p>
          <p className="text-small text-text-muted">Permintaan bicara Guru BK</p>
        </Kartu>
        <Kartu>
          <p className="text-label text-text-muted">Kelengkapan Pretest</p>
          <p className="mt-1 text-title text-text">100%</p>
          <p className="text-small text-success-strong">158 siswa (ITT)</p>
        </Kartu>
      </div>

      <div className="grid grid-cols-1 gap-3 tablet:grid-cols-2">
        <Kartu className="flex flex-col gap-2">
          <h2 className="text-heading text-text">Pintasan Pendampingan</h2>
          <div className="flex flex-wrap gap-2">
            <Link to="/sesi" className="inline-flex min-h-touch items-center rounded-button bg-primary-strong px-4 text-label text-on-primary">
              Kendali Mode Kelas
            </Link>
            <Link to="/moderasi" className="inline-flex min-h-touch items-center rounded-button border border-border bg-surface px-4 text-label text-text">
              Buka Moderasi
            </Link>
            <Link to="/eskalasi" className="inline-flex min-h-touch items-center rounded-button border border-border bg-surface px-4 text-label text-text">
              Eskalasi L15
            </Link>
          </div>
        </Kartu>
        <Kartu className="flex flex-col gap-2">
          <h2 className="text-heading text-text">Pintasan Penelitian</h2>
          <div className="flex flex-wrap gap-2">
            <Link to="/dasbor" className="inline-flex min-h-touch items-center rounded-button bg-secondary px-4 text-label text-on-primary">
              Dasbor Peneliti
            </Link>
            <Link to="/statistik" className="inline-flex min-h-touch items-center rounded-button border border-border bg-surface px-4 text-label text-text">
              Analisis Statistik
            </Link>
            <Link to="/ekspor" className="inline-flex min-h-touch items-center rounded-button border border-border bg-surface px-4 text-label text-text">
              Ekspor Excel 7-Sheet
            </Link>
          </div>
        </Kartu>
      </div>
    </div>
  )
}
