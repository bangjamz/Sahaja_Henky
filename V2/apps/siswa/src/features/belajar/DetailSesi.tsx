import { Imersif, Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { t } from '../../teks'

const KARTU_PAHAMI = [
  {
    judul: 'Kenapa info yang tepat bikin tenang?',
    isi: '[CONTOH] Banyak kabar soal kesehatan remaja beredar di media sosial. Dengan tahu faktanya, kamu tidak mudah panik dan bisa menjaga diri.',
  },
  {
    judul: 'Bukan cara penularan IMS',
    isi: '[CONTOH] Infeksi Menular Seksual (IMS) tidak menular lewat jabat tangan, makan bersama, duduk sebangku, atau gigitan nyamuk.',
  },
  {
    judul: 'Suara Remaja Pati',
    isi: '[DATA BELUM ADA] Slot kutipan anonim hasil wawancara siswa SMP di Eks-Karesidenan Pati pada tahap Analysis.',
  },
]

export function DetailSesi() {
  const { no = '3' } = useParams()
  const navigate = useNavigate()
  const [langkah, setLangkah] = useState(0)
  const [kartuIdx, setKartuIdx] = useState(0)
  const [flipTerbuka, setFlipTerbuka] = useState(false)
  const [chatPilihan, setChatPilihan] = useState<number | null>(null)
  const [kuisPilihan, setKuisPilihan] = useState<'benar' | 'belum' | null>(null)
  const [tugasSelesai, setTugasSelesai] = useState(false)

  const daftarLangkah = ['Buka', 'Pahami', 'Latih', 'Bahas', 'Cek dan Renung', 'Bawa Pulang']

  return (
    <Imersif
      lebar="bacaan"
      progres={{
        sekarang: langkah + 1,
        total: 6,
        label: `Sesi ${no} · Langkah ${langkah + 1} dari 6 (${daftarLangkah[langkah]})`,
      }}
      keluar={{ label: t('umum.keluar'), onKlik: () => navigate('/belajar') }}
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-6 gap-1.5" aria-hidden="true">
          {daftarLangkah.map((nama, idx) => (
            <button
              key={nama}
              type="button"
              onClick={() => setLangkah(idx)}
              className={[
                'h-2.5 rounded-pill transition-colors',
                idx < langkah ? 'bg-success' : idx === langkah ? 'bg-primary-strong' : 'bg-border',
              ].join(' ')}
              aria-label={nama}
            />
          ))}
        </div>

        {langkah === 0 && (
          <Kartu className="flex flex-col gap-3">
            <h1 className="text-title text-text">Langkah 1: Buka (10 menit)</h1>
            <p className="text-body text-text-muted">
              [CONTOH] Tarik napas pelan, ingat kesepakatan kelas untuk saling menghargai, dan pastikan kamu merasa aman selama belajar hari ini.
            </p>
            <Tombol onClick={() => setLangkah(1)}>Lanjut ke Pahami</Tombol>
          </Kartu>
        )}

        {langkah === 1 && (
          <Kartu className="flex flex-col gap-4 overflow-hidden p-0">
            <img src="/aset/ilustrasi-sesi3.png" alt="Ilustrasi diskusi siswa SMP" className="h-48 w-full object-cover" />
            <div className="flex flex-col gap-3 p-5 pt-0">
              <span className="w-fit rounded-pill bg-secondary-soft px-3 py-1 text-label text-secondary">
                Kartu {kartuIdx + 1} dari {KARTU_PAHAMI.length}
              </span>
              <h1 className="text-heading text-text">{KARTU_PAHAMI[kartuIdx]?.judul}</h1>
              <p className="text-body text-text-muted">{KARTU_PAHAMI[kartuIdx]?.isi}</p>
              <div className="flex gap-2">
                <Tombol varian="kedua" disabled={kartuIdx === 0} onClick={() => setKartuIdx((i) => Math.max(0, i - 1))}>
                  {t('umum.kembali')}
                </Tombol>
                {kartuIdx < KARTU_PAHAMI.length - 1 ? (
                  <Tombol onClick={() => setKartuIdx((i) => i + 1)}>Kartu berikutnya</Tombol>
                ) : (
                  <Tombol onClick={() => setLangkah(2)}>Lanjut ke Latih (CBT)</Tombol>
                )}
              </div>
            </div>
          </Kartu>
        )}

        {langkah === 2 && (
          <div className="flex flex-col gap-4">
            <Kartu className="flex flex-col gap-3">
              <span className="w-fit rounded-pill bg-secondary-soft px-3 py-1 text-label text-secondary">
                Fakta atau Mitos?
              </span>
              <button
                type="button"
                onClick={() => setFlipTerbuka((f) => !f)}
                className="rounded-button border border-border bg-primary-soft/60 p-4 text-left"
              >
                <p className="text-body-strong text-text">
                  {flipTerbuka
                    ? '[CONTOH] Mitos! Makan bersama atau berbagi buku tidak menularkan IMS.'
                    : '[CONTOH] "Makan dari piring yang sama bisa langsung menularkan IMS." (Ketuk untuk membuka jawaban)'}
                </p>
              </button>
            </Kartu>

            <Kartu className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <img src="/aset/maskot-haja.png" alt="Haja" className="size-12 rounded-button object-cover" />
                <div>
                  <h1 className="text-body-strong text-text">Chat-Story CBT: Keputusanku</h1>
                  <p className="text-small text-text-muted">Latihan respon asertif bareng Haja</p>
                </div>
              </div>
              <p className="rounded-input bg-primary-soft p-3 text-small text-text">
                [CONTOH] Haja: Kalau ada teman ngajak hal yang bikin kamu tidak nyaman sambil bilang semua anak juga melakukannya, responmu apa?
              </p>
              <div className="flex flex-col gap-2">
                <Tombol varian="kedua" onClick={() => setChatPilihan(1)}>
                  A. Menolak sopan dan alihkan pembicaraan
                </Tombol>
                <Tombol varian="kedua" onClick={() => setChatPilihan(2)}>
                  B. Menjauh dulu lalu cerita ke orang dewasa yang kupercaya
                </Tombol>
              </div>
              {chatPilihan !== null && (
                <LabelStatus jenis="terkirim" teks="Pilihanmu mantap! Kamu tetap pegang kendali atas keputusanmu sendiri." />
              )}
              <Tombol onClick={() => setLangkah(3)}>Lanjut ke Bahas</Tombol>
            </Kartu>
          </div>
        )}

        {langkah === 3 && (
          <Kartu className="flex flex-col gap-3">
            <h1 className="text-title text-text">Langkah 4: Bahas di Kelas (15 menit)</h1>
            <p className="text-body text-text-muted">
              [CONTOH] Pertanyaan pemantik: Menurutmu, kenapa mitos soal kesehatan remaja cepat menyebar di media sosial, dan bagaimana cara mengecek kebenarannya?
            </p>
            <Tombol onClick={() => setLangkah(4)}>Lanjut ke Cek dan Renung</Tombol>
          </Kartu>
        )}

        {langkah === 4 && (
          <Kartu className="flex flex-col gap-3">
            <h1 className="text-title text-text">Langkah 5: Kuis Singkat [CONTOH]</h1>
            <p className="text-body-strong text-text">Manakah yang BUKAN cara penularan IMS?</p>
            <Tombol varian="kedua" onClick={() => setKuisPilihan('benar')}>
              Belajar bareng dan pinjam alat tulis di kelas
            </Tombol>
            <Tombol varian="kedua" onClick={() => setKuisPilihan('belum')}>
              Perilaku berisiko tanpa perlindungan
            </Tombol>
            {kuisPilihan === 'benar' && (
              <LabelStatus jenis="terkirim" teks="Tepat sekali! Aktivitas sosial biasa di sekolah tidak menularkan IMS." />
            )}
            {kuisPilihan === 'belum' && (
              <div className="rounded-input border border-caution bg-caution-soft p-3 text-small text-text">
                Belum tepat. Aktivitas sehari-hari seperti belajar bersama tidak menularkan IMS.
              </div>
            )}
            <Tombol onClick={() => setLangkah(5)}>Lanjut ke Bawa Pulang</Tombol>
          </Kartu>
        )}

        {langkah === 5 && (
          <Kartu className="flex flex-col gap-3">
            <h1 className="text-title text-text">Langkah 6: Bawa Pulang</h1>
            <ul className="list-disc space-y-1 pl-5 text-small text-text-muted">
              <li>IMS tidak menular lewat aktivitas sosial sehari-hari.</li>
              <li>Kamu berhak menolak ajakan yang membuat tidak nyaman.</li>
              <li>Selalu cek informasi dari sumber tepercaya atau Guru BK.</li>
            </ul>
            <label className="flex cursor-pointer items-center gap-2 text-small text-text">
              <input
                type="checkbox"
                checked={tugasSelesai}
                onChange={(e) => setTugasSelesai(e.target.checked)}
                className="size-5 accent-primary-strong"
              />
              <span>Aku siap menjalankan tugas rumah minggu ini</span>
            </label>
            <div className="rounded-input border border-border bg-primary-soft/50 p-3 text-small text-text">
              Ajak ngobrol orang di rumah: bagikan tautan Kartu Obrolan Keluarga minggu ke-{no} (tanpa akun dan tanpa data pribadimu).
            </div>
            <Tombol onClick={() => navigate('/belajar')}>Selesaikan Sesi {no}</Tombol>
          </Kartu>
        )}
      </div>
    </Imersif>
  )
}
