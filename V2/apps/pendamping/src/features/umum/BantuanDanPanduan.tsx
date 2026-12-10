import { Kartu, Tombol } from '@sahaja/ui'
import { Tautan } from '../../app/Tautan'

const LANGKAH_ONBOARDING = [
  {
    nomor: 1,
    judul: 'Masuk Akun Staf dan Atur Peran Tim',
    isi: 'Super Admin atau Peneliti masuk melalui menu Akun, lalu menambahkan akun Fasilitator Kelas dan Guru BK pada menu Kelola Pengguna.',
    tautan: '/akun',
    label: 'Buka Akun Staf',
  },
  {
    nomor: 2,
    judul: 'Bagikan Tautan Izin Orang Tua (L02 Digital)',
    isi: 'Kirim tautan https://appsahaja.my.id/izin-orangtua ke grup WhatsApp orang tua. Begitu orang tua menyetujui dengan emailnya, sistem menerbitkan Kode Aktivasi 6 karakter anak sekaligus menyimpan bukti L02 siap cetak di Dasbor Kelola Siswa.',
    tautan: '/kelola/siswa',
    label: 'Buka Kelola Siswa dan L02',
  },
  {
    nomor: 3,
    judul: 'Jalankan 8 Sesi, Layar Proyektor, dan Moderasi',
    isi: 'Gunakan menu Sesi dan Kelas untuk memimpin 6 langkah pertemuan tatap muka serta menu Moderasi untuk menyetujui pertanyaan siswa sebelum tampil di forum.',
    tautan: '/sesi',
    label: 'Buka Sesi dan Kelas',
  },
  {
    nomor: 4,
    judul: 'Pantau Validasi CVI/SUS, Statistik ANCOVA, dan Ekspor Excel',
    isi: 'Pada menu Penelitian, dr. Henky dapat membuat tautan validasi ahli bertoken, menjalankan uji ANCOVA/Quade/Hayes PROCESS Model 4, serta mengunduh workbook Excel 7-sheet.',
    tautan: '/dasbor',
    label: 'Buka Dasbor Peneliti',
  },
]

const FAQ = [
  {
    tanya: 'Bagaimana jika siswa lupa PIN 4 digit?',
    jawab: 'Siswa tidak menggunakan email demi privasi anak. Guru atau peneliti cukup membuka menu Kelola Siswa lalu menekan tombol Reset PIN untuk menerbitkan kode aktivasi 6 karakter baru.',
  },
  {
    tanya: 'Di mana bukti Informed Consent (L02) orang tua dapat dicetak?',
    jawab: 'Setiap persetujuan orang tua yang masuk melalui /izin-orangtua otomatis tercatat di menu Kelola Siswa. Klik tombol Cetak Bukti L02 pada baris siswa untuk mencetak atau menyimpan PDF arsip KEPK.',
  },
  {
    tanya: 'Bagaimana jika staf lupa kata sandi?',
    jawab: 'Klik Lupa kata sandi pada halaman Masuk Akun Staf. Sistem akan mengirimkan tautan reset sandi yang berlaku 60 menit ke email staf melalui SMTP Google Workspace.',
  },
  {
    tanya: 'Apa yang harus dilakukan jika siswa mengirim tanda bahaya atau butuh bantuan segera?',
    jawab: 'Buka menu Eskalasi (Protokol L15). Catat tindak lanjut rujukan ke Guru BK atau layanan PKPR Puskesmas setempat tanpa mengekspos identitas siswa di forum umum.',
  },
]

export function BantuanDanPanduan() {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-title text-text">Panduan Awal dan Bantuan Staf</h1>
        <p className="mt-1 text-small text-text-muted">
          Onboarding ringkas untuk Peneliti, Fasilitator, Guru BK, dan Admin Sekolah SAHAJA.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {LANGKAH_ONBOARDING.map((item) => (
          <Kartu key={item.nomor} className="flex flex-col justify-between gap-3">
            <div>
              <span className="inline-block rounded-pill bg-bg px-3 py-1 text-label font-semibold text-primary-strong">
                Langkah {item.nomor}
              </span>
              <h2 className="mt-2 text-subtitle text-text">{item.judul}</h2>
              <p className="mt-1 text-small text-text-muted">{item.isi}</p>
            </div>
            <div>
              <Tautan
                href={item.tautan}
                className="inline-flex min-h-touch items-center rounded-button border border-border px-3 text-small font-semibold text-primary-strong hover:bg-bg"
              >
                {item.label}
              </Tautan>
            </div>
          </Kartu>
        ))}
      </div>

      <Kartu className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-subtitle text-text">Pertanyaan yang Sering Ditanyakan (FAQ)</h2>
          <a
            href="/izin-orangtua"
            target="_blank"
            rel="noopener noreferrer"
            className="text-small font-semibold text-primary-strong underline"
          >
            Pratinjau Form Izin Orang Tua (L02)
          </a>
        </div>
        <div className="flex flex-col gap-3">
          {FAQ.map((f) => (
            <div key={f.tanya} className="rounded-button border border-border bg-bg p-3">
              <p className="font-semibold text-text">{f.tanya}</p>
              <p className="mt-1 text-small text-text-muted">{f.jawab}</p>
            </div>
          ))}
        </div>
        <div>
          <Tombol varian="kedua" onClick={() => window.print()}>
            Cetak Panduan Ini
          </Tombol>
        </div>
      </Kartu>
    </div>
  )
}
