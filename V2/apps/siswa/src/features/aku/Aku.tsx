import { Isian, Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { Award, Camera, Shield, UserCog } from 'lucide-react'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { t } from '../../teks'

const LENCANA = ['Kenalan', 'Kesehatan', 'Fakta', 'Keputusan', 'Diskusi', 'Layanan', 'Refleksi', 'Mandiri']

const GALERI_AVATAR = [
  { id: 'haja', label: 'Haja (Hijab)', src: '/aset/maskot-haja.png' },
  { id: 'saja', label: 'Saja (Cowok)', src: '/aset/maskot-saja.png' },
  { id: 'remaja-cewek', label: 'Remaja Cewek', src: '/aset/avatar-remaja-cewek.jpg' },
  { id: 'remaja-cowok', label: 'Remaja Cowok', src: '/aset/avatar-remaja-cowok.jpg' },
  { id: 'penyu', label: 'Penyu Pesisir', src: '/aset/avatar-penyu-lucu.jpg' },
  { id: 'kucing', label: 'Kucing Musik', src: '/aset/avatar-kucing-lucu.jpg' },
]

export function Aku() {
  const navigate = useNavigate()
  const token = localStorage.getItem('sahaja.siswa.token')
  const [nama, setNama] = useState(() => localStorage.getItem('sahaja.siswa.nama') || 'Bintang27')
  const [avatarId, setAvatarId] = useState(() => localStorage.getItem('sahaja.siswa.avatar') || 'haja')
  const [fotoCustom, setFotoCustom] = useState<string | null>(() =>
    localStorage.getItem('sahaja.siswa.foto'),
  )
  const [pinBaru, setPinBaru] = useState('')
  const [tampilInfoFoto, setTampilInfoFoto] = useState(false)
  const [sertifikatUrl, setSertifikatUrl] = useState<string | null>(() =>
    localStorage.getItem('sahaja.siswa.sertifikat'),
  )
  const [memuat, setMemuat] = useState(false)
  const [pesan, setPesan] = useState<string | null>(null)
  const [galat, setGalat] = useState<string | null>(null)

  const avatarAktif =
    fotoCustom || GALERI_AVATAR.find((a) => a.id === avatarId)?.src || '/aset/maskot-haja.png'

  async function simpanProfil(payload: {
    pseudonym?: string
    avatar?: string
    avatar_photo_data?: string
    hapus_foto?: boolean
    pin_baru?: string
  }) {
    setMemuat(true)
    setGalat(null)
    setPesan(null)

    if (payload.pseudonym) localStorage.setItem('sahaja.siswa.nama', payload.pseudonym)
    if (payload.avatar) localStorage.setItem('sahaja.siswa.avatar', payload.avatar)
    if (payload.hapus_foto) {
      localStorage.removeItem('sahaja.siswa.foto')
      setFotoCustom(null)
    } else if (payload.avatar_photo_data) {
      localStorage.setItem('sahaja.siswa.foto', payload.avatar_photo_data)
      setFotoCustom(payload.avatar_photo_data)
    }

    if (!token) {
      setMemuat(false)
      setPesan('Perubahan profil tersimpan di perangkatmu.')
      return
    }

    try {
      const res = await fetch('/api/siswa/profil', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })
      const data = (await res.json()) as { pesan?: string; message?: string }
      if (!res.ok) {
        throw new Error(data.pesan ?? data.message ?? 'Gagal menyimpan perubahan profil.')
      }
      setPesan(data.pesan ?? 'Profil berhasil diperbarui.')
      setPinBaru('')
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal menyinkronkan profil.')
    } finally {
      setMemuat(false)
    }
  }

  function pilihFotoPerangkat(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 250 * 1024) {
      // Perkecil di canvas agar ringan dan cepat.
      const reader = new FileReader()
      reader.onload = () => {
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement('canvas')
          const max = 256
          const skala = Math.min(max / img.width, max / img.height, 1)
          canvas.width = Math.round(img.width * skala)
          canvas.height = Math.round(img.height * skala)
          const ctx = canvas.getContext('2d')
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height)
          const dataUrl = canvas.toDataURL('image/jpeg', 0.8)
          void simpanProfil({ avatar_photo_data: dataUrl })
        }
        if (typeof reader.result === 'string') img.src = reader.result
      }
      reader.readAsDataURL(file)
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        void simpanProfil({ avatar_photo_data: reader.result })
      }
    }
    reader.readAsDataURL(file)
  }

  async function bukaSertifikat() {
    if (sertifikatUrl) {
      window.open(sertifikatUrl, '_blank', 'noopener,noreferrer')
      return
    }
    if (!token) {
      setGalat('Masuk atau daftar akun dulu di tombol Masuk / Ganti Akun untuk menerbitkan sertifikat digitalmu.')
      return
    }
    setMemuat(true)
    setGalat(null)
    try {
      const res = await fetch('/api/siswa/sertifikat', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })
      const data = (await res.json()) as { tautan_sertifikat?: string; message?: string }
      if (!res.ok || !data.tautan_sertifikat) {
        throw new Error(data.message ?? 'Gagal menerbitkan sertifikat.')
      }
      localStorage.setItem('sahaja.siswa.sertifikat', data.tautan_sertifikat)
      setSertifikatUrl(data.tautan_sertifikat)
      window.open(data.tautan_sertifikat, '_blank', 'noopener,noreferrer')
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal membuat sertifikat.')
    } finally {
      setMemuat(false)
    }
  }

  function kirimPengaturan(e: FormEvent) {
    e.preventDefault()
    void simpanProfil({
      pseudonym: nama.trim(),
      pin_baru: pinBaru.length === 4 ? pinBaru : undefined,
    })
  }

  function keluarAkun() {
    localStorage.removeItem('sahaja.siswa.token')
    localStorage.removeItem('sahaja.siswa.nama')
    localStorage.removeItem('sahaja.siswa.sertifikat')
    void navigate('/aktivasi')
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-title text-text">{t('nav.aku')}</h1>

      {pesan && <LabelStatus jenis="terkirim" teks={pesan} />}
      {galat && <LabelStatus jenis="menunggu" teks={galat} />}

      {/* Kartu Profil Utama */}
      <Kartu className="flex flex-wrap items-center gap-4 bg-primary-soft/50">
        <img
          src={avatarAktif}
          alt={`Avatar ${nama}`}
          className="size-16 shrink-0 rounded-card border-2 border-surface object-cover shadow-1"
        />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-heading text-text">{nama}</h2>
          <p className="text-small text-text-muted">
            {token ? 'Akun Aktif · PIN Terpasang' : 'Mode Pratinjau · Belum Masuk Akun'}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <Link
              to="/aktivasi"
              className="inline-flex min-h-touch items-center rounded-button border border-border bg-surface px-3 text-label font-semibold text-primary-strong"
            >
              {token ? t('aku.ganti_akun') : 'Daftar atau Masuk Akun'}
            </Link>
            <Link
              to="/kuesioner"
              className="inline-flex min-h-touch items-center rounded-button bg-primary-strong px-3 text-label font-semibold text-on-primary"
            >
              {t('aku.kenalan_awal')}
            </Link>
          </div>
        </div>
      </Kartu>

      {/* Pilih Avatar Remaja dan Lucu + Opsi Foto Ringan */}
      <Kartu className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-primary-strong">
            <Camera aria-hidden className="size-5" />
            <h2 className="text-body-strong text-text">Pilih Avatar Profil</h2>
          </div>
          {fotoCustom && (
            <Tombol varian="teks" onClick={() => void simpanProfil({ hapus_foto: true })}>
              Pakai Avatar Bawaan
            </Tombol>
          )}
        </div>
        <p className="text-small text-text-muted">
          Pilih salah satu karakter avatar SAHAJA di bawah ini sesuai gayamu.
        </p>

        <div className="grid grid-cols-3 gap-2.5">
          {GALERI_AVATAR.map((item) => {
            const terpilih = !fotoCustom && avatarId === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setAvatarId(item.id)
                  void simpanProfil({ avatar: item.id, hapus_foto: true })
                }}
                className={[
                  'flex min-w-0 flex-col items-center gap-1.5 rounded-card border p-2 text-center transition',
                  terpilih
                    ? 'border-primary-strong bg-primary-soft/60 ring-2 ring-primary-strong/30'
                    : 'border-border bg-surface hover:bg-bg',
                ].join(' ')}
              >
                <img src={item.src} alt={item.label} className="size-14 rounded-button object-cover" />
                <span className="w-full break-words text-label text-text">{item.label}</span>
              </button>
            )
          })}
        </div>

        <div className="rounded-input border border-border bg-bg p-3">
          <button
            type="button"
            onClick={() => setTampilInfoFoto((v) => !v)}
            className="text-left text-small font-semibold text-primary-strong underline"
          >
            {tampilInfoFoto ? 'Tutup pilihan foto galeri' : 'Ingin pakai 1 foto dari galeri HP?'}
          </button>
          {tampilInfoFoto && (
            <div className="mt-2 flex flex-col gap-2 text-small text-text-muted">
              <p>
                Kami sudah menyediakan pilihan avatar di atas agar kamu nyaman. Jika kamu ingin memilih 1 gambar dari galeri perangkatmu, itu sepenuhnya pilihanmu sendiri dan hanya digunakan untuk gambar profilmu di aplikasi ini.
              </p>
              <label className="inline-flex min-h-touch w-fit cursor-pointer items-center rounded-button border border-border bg-surface px-3 font-semibold text-text hover:bg-primary-soft/40">
                <span>Pilih 1 Gambar dari Perangkat</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={pilihFotoPerangkat}
                  className="sr-only"
                />
              </label>
            </div>
          )}
        </div>
      </Kartu>

      {/* Koleksi Lencana (Grid 2 kolom di HP, 4 kolom di tablet+, anti-luber) */}
      <Kartu className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-primary-strong">
          <Award aria-hidden className="size-5" />
          <h2 className="text-body-strong text-text">{t('aku.lencana_judul')}</h2>
        </div>
        <div className="grid grid-cols-2 gap-2.5 tablet:grid-cols-4">
          {LENCANA.map((item, idx) => (
            <div
              key={item}
              className={[
                'min-w-0 rounded-input border px-2.5 py-2.5 text-center text-label break-words',
                idx < 2 ? 'border-accent bg-caution-soft font-semibold text-text' : 'border-border bg-bg text-text-muted',
              ].join(' ')}
            >
              {item}
            </div>
          ))}
        </div>
      </Kartu>

      {/* Sertifikat Digital SAHAJA */}
      <Kartu className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <Shield aria-hidden className="mt-0.5 size-5 shrink-0 text-primary-strong" />
          <div className="min-w-0 flex-1">
            <h2 className="text-body-strong text-text">{t('aku.sertifikat_judul')}</h2>
            <p className="mt-1 text-small text-text-muted">
              Unduh atau cetak Sertifikat Digital SAHAJA (format A4 PDF) sebagai apresiasi partisipasimu.
            </p>
          </div>
        </div>
        <div>
          <Tombol memuat={memuat} onClick={() => void bukaSertifikat()}>
            {sertifikatUrl ? 'Buka dan Unduh Sertifikat Digital (PDF)' : 'Buat dan Unduh Sertifikat Digital'}
          </Tombol>
        </div>
      </Kartu>

      {/* Pengaturan Akun */}
      <Kartu className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-primary-strong">
          <UserCog aria-hidden className="size-5" />
          <h2 className="text-body-strong text-text">Pengaturan Akun</h2>
        </div>
        <form onSubmit={kirimPengaturan} className="flex flex-col gap-3">
          <Isian
            label="Nama Samaran"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            minLength={3}
            maxLength={40}
          />
          <Isian
            label="Ubah PIN 4 Digit (opsional)"
            bantuan="Kosongkan jika tidak ingin mengganti PIN."
            value={pinBaru}
            onChange={(e) => setPinBaru(e.target.value.replace(/\D/g, '').slice(0, 4))}
            inputMode="numeric"
            type="password"
            placeholder="••••"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Tombol type="submit" memuat={memuat}>
              Simpan Pengaturan
            </Tombol>
            {token && (
              <Tombol varian="kedua" type="button" onClick={keluarAkun}>
                Keluar Akun
              </Tombol>
            )}
          </div>
        </form>
      </Kartu>
    </div>
  )
}
