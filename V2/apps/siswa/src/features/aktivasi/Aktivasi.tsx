import { Imersif, Isian, Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { t } from '../../teks'

const KARTU_ASSENT = [
  { judul: 'Apa itu SAHAJA?', isi: 'SAHAJA adalah teman belajar 8 minggu yang seru tentang kesehatan remaja.' },
  { judul: 'Datamu aman', isi: 'Semua aktivitasmu memakai nama samaran, bukan nama asli. Hanya kode rahasia yang tercatat.' },
  { judul: 'Boleh berhenti kapan saja', isi: 'Keikutsertaanmu sukarela dan tidak memengaruhi nilai rapor sekolah.' },
  { judul: 'Avatar dan Foto Profil', isi: 'Kami menyediakan pilihan avatar remaja dan karakter lucu. Jika kamu ingin memilih foto sendiri dari galeri, itu sepenuhnya pilihanmu sendiri.' },
]

const NAMA_CONTOH = ['Bintang27', 'PenyuBiru14', 'KancilCeria8', 'OmbakTenang5', 'JalakPati19']

export function Aktivasi() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const kodeDariUrl = (params.get('kode') ?? '').toUpperCase().slice(0, 6)

  const [mode, setMode] = useState<'daftar' | 'masuk' | 'kode'>(kodeDariUrl ? 'kode' : 'daftar')
  const [tahapDaftar, setTahapDaftar] = useState<1 | 2>(1)
  const [tahapKode, setTahapKode] = useState<'kode' | 'assent' | 'profil'>('kode')

  // Data EULA + Orang Tua (Daftar 1 Pintu)
  const [parentName, setParentName] = useState('')
  const [relation, setRelation] = useState<'ibu' | 'ayah' | 'wali'>('ibu')
  const [parentEmail, setParentEmail] = useState('')
  const [studentName, setStudentName] = useState('')
  const [schoolName, setSchoolName] = useState('')
  const [className, setClassName] = useState('')
  const [setujuEula, setSetujuEula] = useState(false)

  // Data akun siswa
  const [kode, setKode] = useState(kodeDariUrl)
  const [galatKode, setGalatKode] = useState<string | undefined>(undefined)
  const [galatApi, setGalatApi] = useState<string | null>(null)
  const [memuat, setMemuat] = useState(false)
  const [setujuAssent, setSetujuAssent] = useState(false)
  const [namaIdx, setNamaIdx] = useState(0)
  const [namaDaftar, setNamaDaftar] = useState(NAMA_CONTOH[0] ?? 'Bintang27')
  const [namaMasuk, setNamaMasuk] = useState('')
  const [pin, setPin] = useState('')

  const cekKode = () => {
    if (kode.trim().length < 6) {
      setGalatKode(t('katalog.isian_galat'))
      return
    }
    setGalatKode(undefined)
    setTahapKode('assent')
  }

  async function kirimDaftarSatuPintu() {
    setMemuat(true)
    setGalatApi(null)
    try {
      const res = await fetch('/api/siswa/daftar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          parent_name: parentName.trim(),
          relation,
          parent_email: parentEmail.trim(),
          student_name: studentName.trim(),
          school_name: schoolName.trim(),
          class_name: className.trim(),
          pseudonym: namaDaftar.trim(),
          pin,
          avatar: 'haja',
          agreed: setujuEula,
        }),
      })
      const data = (await res.json()) as { token?: string; pesan?: string; message?: string }
      if (!res.ok || !data.token) {
        throw new Error(data.pesan ?? data.message ?? 'Pendaftaran belum berhasil. Periksa kembali isianmu.')
      }
      localStorage.setItem('sahaja.siswa.token', data.token)
      localStorage.setItem('sahaja.siswa.nama', namaDaftar.trim())
      void navigate('/kuesioner')
    } catch (err) {
      setGalatApi(err instanceof Error ? err.message : 'Gagal mendaftarkan akun.')
    } finally {
      setMemuat(false)
    }
  }

  async function kirimAktivasi() {
    setMemuat(true)
    setGalatApi(null)
    const namaPilihan = NAMA_CONTOH[namaIdx] ?? 'Bintang27'
    try {
      const res = await fetch('/api/siswa/aktivasi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          code: kode.trim(),
          pseudonym: namaPilihan,
          pin,
          avatar: 'saja',
        }),
      })
      const data = (await res.json()) as { token?: string; pesan?: string; message?: string }
      if (!res.ok || !data.token) {
        throw new Error(data.pesan ?? data.message ?? 'Kode aktivasi belum valid.')
      }
      localStorage.setItem('sahaja.siswa.token', data.token)
      localStorage.setItem('sahaja.siswa.nama', namaPilihan)
      void navigate('/kuesioner')
    } catch (err) {
      setGalatApi(err instanceof Error ? err.message : 'Gagal mengaktifkan akun.')
    } finally {
      setMemuat(false)
    }
  }

  async function kirimMasukUlang() {
    setMemuat(true)
    setGalatApi(null)
    try {
      const res = await fetch('/api/siswa/masuk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ pseudonym: namaMasuk.trim(), pin }),
      })
      const data = (await res.json()) as {
        token?: string
        siswa?: { avatar?: string; avatar_photo_data?: string | null }
        pesan?: string
        message?: string
      }
      if (!res.ok || !data.token) {
        throw new Error(data.pesan ?? data.message ?? 'Nama samaran atau PIN belum cocok.')
      }
      localStorage.setItem('sahaja.siswa.token', data.token)
      localStorage.setItem('sahaja.siswa.nama', namaMasuk.trim())
      if (data.siswa?.avatar) localStorage.setItem('sahaja.siswa.avatar', data.siswa.avatar)
      if (data.siswa?.avatar_photo_data) {
        localStorage.setItem('sahaja.siswa.foto', data.siswa.avatar_photo_data)
      }
      void navigate('/')
    } catch (err) {
      setGalatApi(err instanceof Error ? err.message : 'Gagal masuk ke akun.')
    } finally {
      setMemuat(false)
    }
  }

  const labelProgres =
    mode === 'masuk'
      ? 'Masuk Akun Siswa'
      : mode === 'daftar'
        ? `Daftar Akun · Langkah ${tahapDaftar} dari 2`
        : `Aktivasi Kode · Langkah ${tahapKode === 'kode' ? 1 : tahapKode === 'assent' ? 2 : 3} dari 3`

  return (
    <Imersif
      lebar="kuesioner"
      progres={{
        sekarang: mode === 'daftar' ? tahapDaftar : mode === 'masuk' ? 1 : tahapKode === 'kode' ? 1 : tahapKode === 'assent' ? 2 : 3,
        total: mode === 'daftar' ? 2 : mode === 'masuk' ? 1 : 3,
        label: labelProgres,
      }}
      keluar={{ label: t('umum.keluar'), onKlik: () => void navigate('/') }}
    >
      {/* Pemilih Mode 3 Tab Ringkas */}
      <div className="mb-3 grid grid-cols-3 gap-1.5 rounded-card border border-border bg-surface p-1">
        {(
          [
            ['daftar', 'Daftar Baru'],
            ['masuk', 'Masuk PIN'],
            ['kode', 'Punya Kode'],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              setMode(k)
              setGalatApi(null)
            }}
            className={[
              'min-h-touch rounded-button px-2 text-label font-semibold transition',
              mode === k ? 'bg-primary-strong text-on-primary' : 'text-text-muted hover:bg-bg',
            ].join(' ')}
          >
            {lbl}
          </button>
        ))}
      </div>

      {galatApi && <LabelStatus jenis="menunggu" teks={galatApi} />}

      {/* MODE 1: DAFTAR 1 PINTU ALA EULA (INFORMED CONSENT + BUAT AKUN) */}
      {mode === 'daftar' && tahapDaftar === 1 && (
        <Kartu className="flex flex-col gap-3.5">
          <div className="flex justify-center gap-3">
            <img src="/aset/maskot-saja.png" alt="Saja" className="size-16 rounded-card object-cover" />
            <img src="/aset/maskot-haja.png" alt="Haja" className="size-16 rounded-card object-cover" />
          </div>
          <h1 className="text-center text-title text-text">Persetujuan Orang Tua dan Pendaftaran</h1>
          <div className="max-h-40 overflow-y-auto rounded-input border border-border bg-bg p-3 text-small text-text-muted">
            <p className="font-semibold text-text">Ringkasan Persetujuan (Informed Consent):</p>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              <li>SAHAJA adalah aplikasi edukasi kesehatan remaja (8 sesi) yang aman, bebas iklan, dan bebas pelacak pihak ketiga.</li>
              <li>Siswa belajar memakai Nama Samaran; identitas asli orang tua dan anak disimpan terenkripsi terpisah.</li>
              <li>Kami telah menyediakan pilihan avatar remaja dan karakter lucu. Jika siswa memilih mengganti foto profil dari galeri perangkat, hal tersebut dilakukan secara sadar dan sukarela hanya untuk tampilan profil aplikasi.</li>
              <li>Salinan bukti persetujuan ini akan dikirimkan otomatis ke email orang tua atau wali.</li>
            </ul>
          </div>
          <Isian
            label="Nama Lengkap Orang Tua atau Wali"
            required
            placeholder="Contoh: Budi Santoso"
            value={parentName}
            onChange={(e) => setParentName(e.target.value)}
          />
          <div className="grid grid-cols-1 gap-3 tablet:grid-cols-2">
            <label className="flex flex-col gap-1 text-small font-semibold text-text">
              Hubungan
              <select
                value={relation}
                onChange={(e) => setRelation(e.target.value as 'ibu' | 'ayah' | 'wali')}
                className="min-h-touch rounded-button border border-border bg-surface px-3 text-body font-normal text-text"
              >
                <option value="ibu">Ibu Kandung</option>
                <option value="ayah">Ayah Kandung</option>
                <option value="wali">Wali Resmi</option>
              </select>
            </label>
            <Isian
              label="Email Orang Tua atau Wali"
              type="email"
              required
              placeholder="orangtua@email.com"
              value={parentEmail}
              onChange={(e) => setParentEmail(e.target.value)}
            />
          </div>
          <label className="flex cursor-pointer items-start gap-2.5 rounded-input border border-border bg-bg p-3 text-small text-text">
            <input
              type="checkbox"
              checked={setujuEula}
              onChange={(e) => setSetujuEula(e.target.checked)}
              className="mt-1 size-5 accent-primary-strong"
            />
            <span>
              Saya orang tua atau wali telah membaca penjelasan di atas dan menyetujui keikutsertaan anak saya di SAHAJA secara sukarela.
            </span>
          </label>
          <Tombol
            disabled={!setujuEula || parentName.trim().length < 3 || !parentEmail.includes('@')}
            onClick={() => setTahapDaftar(2)}
          >
            Lanjut Buat Akun Siswa
          </Tombol>
        </Kartu>
      )}

      {mode === 'daftar' && tahapDaftar === 2 && (
        <Kartu className="flex flex-col gap-3.5">
          <h1 className="text-title text-text">Buat Akun Belajar Siswa</h1>
          <Isian
            label="Nama Lengkap Siswa (untuk arsip izin dan sertifikat)"
            required
            placeholder="Sesuai daftar kelas"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
          />
          <div className="grid grid-cols-1 gap-3 tablet:grid-cols-2">
            <Isian
              label="Nama Sekolah (SMP)"
              required
              placeholder="Contoh: SMPN 1 Pati"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
            />
            <Isian
              label="Kelas"
              required
              placeholder="Contoh: 8A"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
            />
          </div>
          <Isian
            label="Nama Samaran (tampil di aplikasi)"
            bantuan="Gunakan nama samaran keren, bukan nama asli."
            required
            value={namaDaftar}
            onChange={(e) => setNamaDaftar(e.target.value)}
          />
          <Isian
            label="Buat PIN 4 Digit (untuk masuk lagi nanti)"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            inputMode="numeric"
            type="password"
            placeholder="1234"
          />
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <Tombol varian="kedua" className="w-full justify-center" onClick={() => setTahapDaftar(1)}>
              Kembali
            </Tombol>
            <Tombol
              className="w-full justify-center"
              memuat={memuat}
              disabled={
                studentName.trim().length < 3 ||
                schoolName.trim().length < 3 ||
                className.trim().length < 1 ||
                namaDaftar.trim().length < 3 ||
                pin.length < 4
              }
              onClick={() => void kirimDaftarSatuPintu()}
            >
              Daftar dan Mulai
            </Tombol>
          </div>
        </Kartu>
      )}

      {/* MODE 2: MASUK ULANG DENGAN NAMA SAMARAN + PIN */}
      {mode === 'masuk' && (
        <Kartu className="flex flex-col gap-4">
          <h1 className="text-center text-title text-text">Masuk dengan Nama Samaran</h1>
          <Isian
            label="Nama Samaran"
            placeholder="Contoh: BintangDemo"
            value={namaMasuk}
            onChange={(e) => setNamaMasuk(e.target.value)}
          />
          <Isian
            label={t('aktivasi.pin_label')}
            bantuan="Jika lupa PIN, minta guru atau fasilitator untuk reset PIN."
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            inputMode="numeric"
            type="password"
            placeholder="1234"
          />
          <Tombol
            disabled={namaMasuk.trim().length < 3 || pin.length < 4}
            memuat={memuat}
            onClick={() => void kirimMasukUlang()}
          >
            Masuk Sekarang
          </Tombol>
        </Kartu>
      )}

      {/* MODE 3: AKTIVASI VIA KODE 6 KARAKTER */}
      {mode === 'kode' && tahapKode === 'kode' && (
        <Kartu className="flex flex-col gap-4">
          <h1 className="text-center text-title text-text">{t('aktivasi.judul')}</h1>
          <Isian
            label={t('katalog.isian_label')}
            bantuan={t('katalog.isian_bantuan')}
            galat={galatKode}
            value={kode}
            onChange={(e) => setKode(e.target.value.toUpperCase())}
            maxLength={6}
            placeholder="DEMO8A"
          />
          <Tombol onClick={cekKode}>{t('umum.lanjut')}</Tombol>
        </Kartu>
      )}

      {mode === 'kode' && tahapKode === 'assent' && (
        <Kartu className="flex flex-col gap-4">
          <h1 className="text-title text-text">{t('aktivasi.assent_judul')}</h1>
          <div className="flex flex-col gap-2.5">
            {KARTU_ASSENT.map((k) => (
              <div key={k.judul} className="rounded-input border border-border bg-bg p-3">
                <h2 className="text-body-strong text-text">{k.judul}</h2>
                <p className="mt-0.5 text-small text-text-muted">{k.isi}</p>
              </div>
            ))}
          </div>
          <label className="flex cursor-pointer items-start gap-2.5 text-small text-text">
            <input
              type="checkbox"
              checked={setujuAssent}
              onChange={(e) => setSetujuAssent(e.target.checked)}
              className="mt-1 size-5 accent-primary-strong"
            />
            <span>{t('aktivasi.assent_centang')}</span>
          </label>
          <Tombol disabled={!setujuAssent} onClick={() => setTahapKode('profil')}>
            {t('umum.lanjut')}
          </Tombol>
        </Kartu>
      )}

      {mode === 'kode' && tahapKode === 'profil' && (
        <Kartu className="flex flex-col gap-4">
          <h1 className="text-title text-text">{t('aktivasi.profil_judul')}</h1>
          <LabelStatus jenis="menunggu" teks={t('aktivasi.peringatan_nama')} />
          <div className="flex items-center justify-between rounded-input border border-border bg-bg px-4 py-3">
            <div>
              <p className="text-label text-text-muted">{t('aktivasi.nama_label')}</p>
              <p className="text-heading text-text">{NAMA_CONTOH[namaIdx]}</p>
            </div>
            <Tombol varian="kedua" onClick={() => setNamaIdx((i) => (i + 1) % NAMA_CONTOH.length)}>
              {t('aktivasi.acak_nama')}
            </Tombol>
          </div>
          <Isian
            label={t('aktivasi.pin_label')}
            bantuan={t('aktivasi.pin_bantuan')}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            inputMode="numeric"
            type="password"
            placeholder="1234"
          />
          <Tombol disabled={pin.length < 4} memuat={memuat} onClick={() => void kirimAktivasi()}>
            {t('aktivasi.mulai_kenalan')}
          </Tombol>
        </Kartu>
      )}
    </Imersif>
  )
}
