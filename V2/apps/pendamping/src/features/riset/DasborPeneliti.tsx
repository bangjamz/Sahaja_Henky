import { Kartu, LabelStatus } from '@sahaja/ui'
import { t } from '../../teks'

const FUNNEL = [
  { tahap: 'Disaring dan Consent Orang Tua (L02)', jumlah: 166, persen: 100 },
  { tahap: 'Assent dan Aktivasi Kode (L03)', jumlah: 158, persen: 95 },
  { tahap: 'Pretest Lengkap (ITT)', jumlah: 158, persen: 95 },
  { tahap: 'Posttest Lengkap', jumlah: 152, persen: 91 },
  { tahap: 'Per-Protocol (Minimal 6 Sesi)', jumlah: 146, persen: 88 },
]

const SEKOLAH = [
  { kode: 'E1', kelompok: 'Eksperimen', pre: '40/40', sesi: '38/40', post: '39/40', sus: '39/40' },
  { kode: 'E2', kelompok: 'Eksperimen', pre: '39/39', sesi: '36/39', post: '37/39', sus: '37/39' },
  { kode: 'K1', kelompok: 'Kontrol', pre: '40/40', sesi: 'Waitlist', post: '38/40', sus: 'Tidak wajib' },
  { kode: 'K2', kelompok: 'Kontrol', pre: '39/39', sesi: 'Waitlist', post: '38/39', sus: 'Tidak wajib' },
]

export function DasborPeneliti() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-title text-text">{t('nav.dasbor')}</h1>
          <p className="mt-1 text-small text-text-muted">{t('riset.dasbor_sub')}</p>
        </div>
        <LabelStatus jenis="menunggu" teks={t('riset.penanda_contoh')} />
      </div>

      <div className="grid grid-cols-1 gap-3 tablet:grid-cols-2 desktop:grid-cols-4">
        <Kartu>
          <p className="text-label text-text-muted">{t('riset.kpi_itt')}</p>
          <p className="mt-1 text-title text-text">158</p>
          <p className="text-small text-primary-strong">79 Eksperimen, 79 Kontrol</p>
        </Kartu>
        <Kartu>
          <p className="text-label text-text-muted">{t('riset.kpi_lengkap')}</p>
          <p className="mt-1 text-title text-text">152</p>
          <p className="text-small text-primary-strong">96,2% retensi</p>
        </Kartu>
        <Kartu>
          <p className="text-label text-text-muted">{t('riset.kpi_pp')}</p>
          <p className="mt-1 text-title text-text">146</p>
          <p className="text-small text-primary-strong">92,4% memenuhi dosis</p>
        </Kartu>
        <Kartu>
          <p className="text-label text-text-muted">{t('riset.kpi_sus')}</p>
          <p className="mt-1 text-title text-text">82,5</p>
          <p className="text-small text-success-strong">Target di atas 68</p>
        </Kartu>
      </div>

      <div className="grid grid-cols-1 gap-4 desktop:grid-cols-2">
        <Kartu className="flex flex-col gap-3">
          <h2 className="text-heading text-text">{t('riset.funnel_judul')}</h2>
          <div className="flex flex-col gap-2.5">
            {FUNNEL.map((f) => (
              <div key={f.tahap} className="flex flex-col gap-1">
                <div className="flex justify-between text-small">
                  <span className="font-medium text-text">{f.tahap}</span>
                  <span className="font-semibold text-text">{f.jumlah}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-pill bg-bg">
                  <div className="h-full rounded-pill bg-secondary" style={{ width: `${f.persen}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Kartu>

        <Kartu className="flex flex-col gap-3 overflow-x-auto">
          <h2 className="text-heading text-text">{t('riset.sekolah_judul')}</h2>
          <table className="w-full border-collapse text-left text-small">
            <thead>
              <tr className="bg-bg text-text">
                <th className="border border-border px-3 py-2">Kode</th>
                <th className="border border-border px-3 py-2">Kelompok</th>
                <th className="border border-border px-3 py-2">Pretest</th>
                <th className="border border-border px-3 py-2">Sesi 6+</th>
                <th className="border border-border px-3 py-2">Posttest</th>
                <th className="border border-border px-3 py-2">SUS</th>
              </tr>
            </thead>
            <tbody>
              {SEKOLAH.map((s) => (
                <tr key={s.kode}>
                  <td className="border border-border px-3 py-2 font-semibold">{s.kode}</td>
                  <td className="border border-border px-3 py-2">{s.kelompok}</td>
                  <td className="border border-border px-3 py-2">{s.pre}</td>
                  <td className="border border-border px-3 py-2">{s.sesi}</td>
                  <td className="border border-border px-3 py-2">{s.post}</td>
                  <td className="border border-border px-3 py-2">{s.sus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Kartu>
      </div>
    </div>
  )
}
