import { Imersif, Isian, Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { t } from '../../teks'

const KARTU_ASSENT = [
  { judul: 'Apa itu SAHAJA?', isi: 'SAHAJA adalah teman belajar 8 minggu yang seru tentang kesehatan remaja.' },
  { judul: 'Datamu aman', isi: 'Semua aktivitasmu memakai nama samaran, bukan nama asli. Hanya kode rahasia yang tercatat.' },
  { judul: 'Boleh berhenti kapan saja', isi: 'Keikutsertaanmu sukarela dan tidak memengaruhi nilai rapor sekolah.' },
  { judul: 'Keselamatanmu utama', isi: 'Bila tulisanmu menunjukkan kamu dalam bahaya, guru BK akan dibantu untuk menghubungimu dengan aman.' },
]

const NAMA_CONTOH = ['Bintang27', 'PenyuBiru14', 'KancilCeria8', 'OmbakTenang5', 'JalakPati19']

export function Aktivasi() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [mode, setMode] = useState<'aktivasi' | 'masuk'>('aktivasi')
  const [tahap, setTahap] = useState<'kode' | 'assent' | 'profil'>('kode')
  const [kode, setKode] = useState((params.get('kode') ?? '').toUpperCase().slice(0, 6))
  const [galatKode, setGalatKode] = useState<string | undefined>(undefined)
  const [galatApi, setGalatApi] = useState<string | null>(null)
  const [memuat, setMemuat] = useState(false)
  const [setuju, setSetuju] = useState(false)
  const [namaIdx, setNamaIdx] = useState(0)
  const [namaMasuk, setNamaMasuk] = useState('')
  const [pin, setPin] = useState('')

  const cekKode = () => {
    if (kode.trim().length < 6) {
      setGalatKode(t('katalog.isian_galat'))
      return
    }
    setGalatKode(undefined)
    setTahap('assent')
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
      const data = (await res.json()) as { token?: string; pesan?: string; message?: string }
      if (!res.ok || !data.token) {
        throw new Error(data.pesan ?? data.message ?? 'Nama samaran atau PIN belum cocok.')
      }
      localStorage.setItem('sahaja.siswa.token', data.token)
      localStorage.setItem('sahaja.siswa.nama', namaMasuk.trim())
      void navigate('/')
    } catch (err) {
      setGalatApi(err instanceof Error ? err.message : 'Gagal masuk ke akun.')
    } finally {
      setMemuat(false)
    }
  }

  const langkahNo = tahap === 'kode' ? 1 : tahap === 'assent' ? 2 : 3

  return (
    <Imersif
      lebar="kuesioner"
      progres={{
        sekarang: mode === 'masuk' ? 1 : langkahNo,
        total: mode === 'masuk' ? 1 : 3,
        label: mode === 'masuk' ? 'Masuk Ulang Siswa' : `Langkah ${langkahNo} dari 3`,
      }}
      keluar={{ label: t('umum.keluar'), onKlik: () => void navigate('/') }}
    >
      {galatApi && <LabelStatus jenis="menunggu" teks={galatApi} />}

      {mode === 'masuk' && (
        <Kartu className="flex flex-col gap-4">
          <h1 className="text-center text-title text-text">Masuk dengan Nama Samaran</h1>
          <Isian
            label="Nama Samaran"
            placeholder="Contoh: Bintang27"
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
          <Tombol varian="teks" onClick={() => setMode('aktivasi')}>
            Belum aktif? Masukkan kode aktivasi 6 karakter
          </Tombol>
        </Kartu>
      )}

      {mode === 'aktivasi' && tahap === 'kode' && (
        <Kartu className="flex flex-col gap-4">
          <div className="flex justify-center gap-3">
            <img src="/aset/maskot-saja.png" alt="Saja" className="size-20 rounded-card object-cover" />
            <img src="/aset/maskot-haja.png" alt="Haja" className="size-20 rounded-card object-cover" />
          </div>
          <h1 className="text-center text-title text-text">{t('aktivasi.judul')}</h1>
          <Isian
            label={t('katalog.isian_label')}
            bantuan={t('katalog.isian_bantuan')}
            galat={galatKode}
            value={kode}
            onChange={(e) => setKode(e.target.value.toUpperCase())}
            maxLength={6}
            placeholder="SHJ8A1"
          />
          <Tombol onClick={cekKode}>{t('umum.lanjut')}</Tombol>
          <div className="flex flex-col gap-1 text-center text-small text-text-muted">
            <Tombol varian="teks" onClick={() => setMode('masuk')}>
              Sudah punya akun? Masuk dengan Nama Samaran dan PIN
            </Tombol>
            <a href="/izin-orangtua" className="font-semibold text-primary-strong underline">
              Belum punya kode? Minta orang tua isi Izin L02 di sini
            </a>
          </div>
        </Kartu>
      )}

      {mode === 'aktivasi' && tahap === 'assent' && (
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
              checked={setuju}
              onChange={(e) => setSetuju(e.target.checked)}
              className="mt-1 size-5 accent-primary-strong"
            />
            <span>{t('aktivasi.assent_centang')}</span>
          </label>
          <Tombol disabled={!setuju} onClick={() => setTahap('profil')}>
            {t('umum.lanjut')}
          </Tombol>
        </Kartu>
      )}

      {mode === 'aktivasi' && tahap === 'profil' && (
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
