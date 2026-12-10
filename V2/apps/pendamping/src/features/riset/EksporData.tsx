import { Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { t } from '../../teks'

const SHEETS = [
  ['1. Master_Wide_SPSS', '1 baris per siswa (id_resp, kelompok, karakteristik, pg_pre, pg_post, pg_gain, sk_pre, sk_post, sk_gain, sus_skor, itt, pp)'],
  ['2. Master_Long_Codebook', '1 baris per pengukuran dengan skor per butir pg01_s sampai pg27_s dan sk01_s sampai sk10_s'],
  ['3. Keterlaksanaan_Fidelity', 'Kehadiran S1 sampai S8, penuntasan S1 sampai S8, skor kuis, menit belajar, login, forum'],
  ['4. SUS_dan_Respon', 'Butir sus01 sampai sus10, skor SUS 0 sampai 100, keterbacaan L10, angket respon L12, saran'],
  ['5. Validasi_Ahli_CVI', 'Rekap validator L07, L08, L09, rata-rata skor, catatan revisi'],
  ['6. Ringkasan_Statistik', 'Ringkasan KR-20, Cronbach, S-CVI, SUS, ANCOVA, Quade ANCOVA, dan PROCESS Model 4'],
  ['7. Kamus_Codebook', 'Metadata variabel sesuai 06 Codebook Data Penelitian.md'],
]

export function EksporData() {
  const unduhCsvContoh = () => {
    const csv = [
      'id_resp,sekolah,kelompok,pg_pre,pg_post,pg_gain,sk_pre,sk_post,sk_gain,jml_sesi_selesai,sus_skor,itt,pp',
      'E1-001,E1,1,12,23,11,31,44,13,8,85.0,1,1',
      'K1-001,K1,0,13,14,1,32,34,2,0,,1,1',
    ].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'SAHAJA_Master_Wide_CONTOH.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-title text-text">{t('nav.ekspor')}</h1>
        <p className="mt-1 text-small text-text-muted">{t('riset.ekspor_sub')}</p>
      </div>

      <Kartu className="flex flex-col gap-4">
        <LabelStatus jenis="terkirim" teks={t('riset.ekspor_info')} />
        <div className="flex flex-wrap gap-2">
          <Tombol onClick={unduhCsvContoh}>{t('riset.unduh_csv')}</Tombol>
          <a
            href="/api/penelitian/1/ekspor/excel"
            className="inline-flex min-h-touch items-center justify-center rounded-button border border-border bg-surface px-4 text-body-strong text-primary-strong"
          >
            {t('riset.unduh_excel')}
          </a>
        </div>
      </Kartu>

      <Kartu className="overflow-x-auto">
        <h2 className="mb-3 text-heading text-text">Struktur 7 Sheet Workbook Excel</h2>
        <table className="w-full border-collapse text-left text-small">
          <thead>
            <tr className="bg-[#F2F2F2] text-text">
              <th className="border border-border px-3 py-2">Sheet</th>
              <th className="border border-border px-3 py-2">Isi Sesuai Codebook</th>
            </tr>
          </thead>
          <tbody>
            {SHEETS.map(([nama, ket]) => (
              <tr key={nama}>
                <td className="border border-border px-3 py-2 font-semibold">{nama}</td>
                <td className="border border-border px-3 py-2">{ket}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Kartu>
    </div>
  )
}
