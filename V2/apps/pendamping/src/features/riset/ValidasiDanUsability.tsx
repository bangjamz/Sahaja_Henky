import { Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useState } from 'react'
import { t } from '../../teks'

const VALIDATOR = [
  { kode: 'V-M1', instr: 'L07 Materi', bidang: 'Kesehatan Reproduksi', status: 'Terkirim', skor: '92%' },
  { kode: 'V-D1', instr: 'L08 Media', bidang: 'Teknologi Pendidikan', status: 'Terkirim', skor: '95%' },
  { kode: 'V-I1', instr: 'L09 CVI', bidang: 'Metodologi Riset', status: 'Terkirim', skor: 'I-CVI 0,96' },
  { kode: 'V-I2', instr: 'L09 CVI', bidang: 'Promosi Kesehatan', status: 'Menunggu', skor: 'Belum diisi' },
]

export function ValidasiDanUsability() {
  const [pesanToken, setPesanToken] = useState<string | null>(null)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-title text-text">{t('nav.validasi')}</h1>
          <p className="mt-1 text-small text-text-muted">{t('riset.validasi_sub')}</p>
        </div>
        <Tombol onClick={() => setPesanToken(t('riset.token_dibuat'))}>{t('riset.buat_token')}</Tombol>
      </div>

      {pesanToken && <LabelStatus jenis="terkirim" teks={pesanToken} />}

      <div className="grid grid-cols-1 gap-3 tablet:grid-cols-2 desktop:grid-cols-4">
        <Kartu>
          <p className="text-label text-text-muted">Ahli Materi (L07)</p>
          <p className="mt-1 text-title text-text">91,7%</p>
          <p className="text-small text-success-strong">Sangat Layak [CONTOH]</p>
        </Kartu>
        <Kartu>
          <p className="text-label text-text-muted">Ahli Media (L08)</p>
          <p className="mt-1 text-title text-text">94,2%</p>
          <p className="text-small text-success-strong">Sangat Layak [CONTOH]</p>
        </Kartu>
        <Kartu>
          <p className="text-label text-text-muted">Validasi Isi (L09)</p>
          <p className="mt-1 text-title text-text">0,96</p>
          <p className="text-small text-success-strong">S-CVI/Ave memenuhi 0,90+</p>
        </Kartu>
        <Kartu>
          <p className="text-label text-text-muted">Reliabilitas Pilot</p>
          <p className="mt-1 text-title text-text">0,84 / 0,87</p>
          <p className="text-small text-primary-strong">KR-20 / Cronbach Alpha</p>
        </Kartu>
      </div>

      <Kartu className="overflow-x-auto">
        <h2 className="mb-3 text-heading text-text">Daftar Undangan Token Validator (Tabel 4.12 sampai 4.15)</h2>
        <table className="w-full border-collapse text-left text-small">
          <thead>
            <tr className="bg-[#F2F2F2] text-text">
              <th className="border border-border px-3 py-2">Kode</th>
              <th className="border border-border px-3 py-2">Instrumen</th>
              <th className="border border-border px-3 py-2">Bidang</th>
              <th className="border border-border px-3 py-2">Status</th>
              <th className="border border-border px-3 py-2">Skor [CONTOH]</th>
            </tr>
          </thead>
          <tbody>
            {VALIDATOR.map((v) => (
              <tr key={v.kode}>
                <td className="border border-border px-3 py-2 font-semibold">{v.kode}</td>
                <td className="border border-border px-3 py-2">{v.instr}</td>
                <td className="border border-border px-3 py-2">{v.bidang}</td>
                <td className="border border-border px-3 py-2">{v.status}</td>
                <td className="border border-border px-3 py-2">{v.skor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Kartu>
    </div>
  )
}
