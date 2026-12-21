import { Isian, Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import {
  ambilProfilStaf,
  hapusSesiStaf,
  headerAuthStaf,
  simpanSesiStaf,
  type ProfilStaf,
} from './authStore'

type ModeAuth = 'masuk' | 'lupa' | 'reset'

export function AkunDanMasuk({ modeAwal = 'masuk' }: { modeAwal?: ModeAuth }) {
  const navigate = useNavigate()
  const accountPage = useLocation().pathname === '/akun'
  const [params] = useSearchParams()
  const tokenResetUrl = params.get('token') ?? ''
  const emailResetUrl = params.get('email') ?? ''

  const [profil, setProfil] = useState<ProfilStaf | null>(() =>
    accountPage ? ambilProfilStaf() : null,
  )
  const [mode, setMode] = useState<ModeAuth>(tokenResetUrl ? 'reset' : modeAwal)
  const [email, setEmail] = useState(emailResetUrl)
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [tokenReset, setTokenReset] = useState(tokenResetUrl)
  const [memuat, setMemuat] = useState(false)
  const [pesan, setPesan] = useState<string | null>(null)
  const [galat, setGalat] = useState<string | null>(null)

  async function kirimMasuk(e: FormEvent) {
    e.preventDefault()
    setMemuat(true)
    setGalat(null)
    setPesan(null)
    try {
      const res = await fetch('/api/auth/masuk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const data = (await res.json()) as {
        token?: string
        pengguna?: ProfilStaf
        pesan?: string
        message?: string
      }
      if (!res.ok || !data.token || !data.pengguna) {
        throw new Error(data.pesan ?? data.message ?? 'Email atau kata sandi belum cocok.')
      }
      simpanSesiStaf(data.token, data.pengguna)
      if (!ambilProfilStaf()) {
        setGalat('Browser tidak dapat menyimpan sesi. Izinkan penyimpanan situs, lalu coba lagi.')
        return
      }
      if (data.pengguna.is_researcher && !data.pengguna.is_super_admin) {
        void navigate('/peneliti', { replace: true })
        return
      }
      if (data.pengguna.roles.some((r) => r.role === 'facilitator')) {
        void navigate('/fasilitator', { replace: true })
        return
      }
      void navigate('/', { replace: true })
      setPassword('')
      setPesan(`Berhasil masuk sebagai ${data.pengguna.name}.`)
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal terhubung ke server.')
    } finally {
      setMemuat(false)
    }
  }

  async function kirimLupaSandi(e: FormEvent) {
    e.preventDefault()
    setMemuat(true)
    setGalat(null)
    setPesan(null)
    try {
      const res = await fetch('/api/auth/lupa-sandi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = (await res.json()) as { pesan?: string; message?: string }
      if (!res.ok) {
        throw new Error(data.pesan ?? data.message ?? 'Gagal memproses permintaan.')
      }
      setPesan(data.pesan ?? 'Jika email terdaftar, tautan reset kata sandi telah dikirim.')
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal terhubung ke server.')
    } finally {
      setMemuat(false)
    }
  }

  async function kirimResetSandi(e: FormEvent) {
    e.preventDefault()
    setMemuat(true)
    setGalat(null)
    setPesan(null)
    try {
      const res = await fetch('/api/auth/reset-sandi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email,
          token: tokenReset,
          password,
          password_confirmation: passwordConfirm,
        }),
      })
      const data = (await res.json()) as { pesan?: string; message?: string }
      if (!res.ok) {
        throw new Error(data.pesan ?? data.message ?? 'Tautan reset tidak valid.')
      }
      setPesan(data.pesan ?? 'Kata sandi diperbarui. Silakan masuk.')
      setPassword('')
      setPasswordConfirm('')
      setMode('masuk')
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal memperbarui kata sandi.')
    } finally {
      setMemuat(false)
    }
  }

  async function kirimGantiSandi(e: FormEvent) {
    e.preventDefault()
    setMemuat(true)
    setGalat(null)
    setPesan(null)
    try {
      const res = await fetch('/api/auth/ganti-sandi', {
        method: 'POST',
        headers: headerAuthStaf(),
        body: JSON.stringify({
          current_password: currentPassword,
          password,
          password_confirmation: passwordConfirm,
        }),
      })
      const data = (await res.json()) as { pesan?: string; message?: string }
      if (!res.ok) {
        throw new Error(data.pesan ?? data.message ?? 'Gagal mengganti kata sandi.')
      }
      setCurrentPassword('')
      setPassword('')
      setPasswordConfirm('')
      setPesan(data.pesan ?? 'Kata sandi berhasil diperbarui.')
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal mengganti kata sandi.')
    } finally {
      setMemuat(false)
    }
  }

  async function keluar() {
    try {
      await fetch('/api/auth/keluar', { method: 'POST', headers: headerAuthStaf() })
    } catch {
      // Tetap bersihkan sesi lokal walau jaringan putus.
    }
    hapusSesiStaf()
    setProfil(null)
    void navigate('/masuk', { replace: true })
  }

  if (profil) {
    return (
      <div className="flex max-w-2xl flex-col gap-5">
        <div>
          <h1 className="text-title text-text">Akun Staf SAHAJA</h1>
          <p className="mt-1 text-small text-text-muted">
            Kelola profil aktif, peran penelitian, dan keamanan kata sandi Anda.
          </p>
        </div>

        {pesan && <LabelStatus jenis="terkirim" teks={pesan} />}
        {galat && <LabelStatus jenis="menunggu" teks={galat} />}

        <Kartu className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-subtitle text-text">{profil.name}</h2>
              <p className="text-small text-text-muted">{profil.email}</p>
            </div>
            <Tombol varian="kedua" onClick={() => void keluar()}>
              Keluar
            </Tombol>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {profil.roles.map((r) => (
              <span
                key={r.id}
                className="rounded-pill bg-bg px-3 py-1 text-label font-semibold text-primary-strong"
              >
                {r.role} ({r.scope_type})
              </span>
            ))}
          </div>
        </Kartu>

        <Kartu>
          <h2 className="text-subtitle text-text">Ganti Kata Sandi</h2>
          <form onSubmit={(e) => void kirimGantiSandi(e)} className="mt-3 flex flex-col gap-3">
            <Isian
              label="Kata Sandi Saat Ini"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Isian
              label="Kata Sandi Baru (minimal 10 karakter)"
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Isian
              label="Ulangi Kata Sandi Baru"
              type="password"
              required
              minLength={10}
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
            />
            <div>
              <Tombol type="submit" memuat={memuat}>
                Simpan Kata Sandi Baru
              </Tombol>
            </div>
          </form>
        </Kartu>
      </div>
    )
  }

  return (
    <div className="flex max-w-lg flex-col gap-5">
      <div>
        <h1 className="text-title text-text">
          {mode === 'masuk' && 'Masuk pendamping'}
          {mode === 'lupa' && 'Lupa Kata Sandi'}
          {mode === 'reset' && 'Atur Ulang Kata Sandi'}
        </h1>
        <p className="mt-1 text-small text-text-muted">
          {location.hostname === 'demo.appsahaja.my.id'
            ? 'Gunakan akun latihan peneliti atau fasilitator.'
            : 'Gunakan akun staf, peneliti, atau fasilitator yang terdaftar.'}
        </p>
      </div>

      {pesan && <LabelStatus jenis="terkirim" teks={pesan} />}
      {galat && <LabelStatus jenis="menunggu" teks={galat} />}

      {mode === 'masuk' && (
        <Kartu>
          <form onSubmit={(e) => void kirimMasuk(e)} className="flex flex-col gap-3">
            <Isian
              label="Email"
              autoComplete="username"
              type="email"
              required
              placeholder="nama@appsahaja.my.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Isian
              label="Kata sandi"
              autoComplete="current-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <Tombol type="submit" memuat={memuat}>
                Masuk
              </Tombol>
              <Tombol varian="teks" type="button" onClick={() => setMode('lupa')}>
                Lupa kata sandi?
              </Tombol>
            </div>
          </form>
        </Kartu>
      )}

      {mode === 'lupa' && (
        <Kartu>
          <form onSubmit={(e) => void kirimLupaSandi(e)} className="flex flex-col gap-3">
            <Isian
              label="Email Terdaftar"
              type="email"
              required
              placeholder="nama@appsahaja.my.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <Tombol type="submit" memuat={memuat}>
                Kirim Tautan Reset
              </Tombol>
              <Tombol varian="teks" type="button" onClick={() => setMode('masuk')}>
                Kembali ke Masuk
              </Tombol>
            </div>
          </form>
        </Kartu>
      )}

      {mode === 'reset' && (
        <Kartu>
          <form onSubmit={(e) => void kirimResetSandi(e)} className="flex flex-col gap-3">
            <Isian
              label="Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Isian
              label="Token Reset dari Email"
              required
              value={tokenReset}
              onChange={(e) => setTokenReset(e.target.value)}
            />
            <Isian
              label="Kata Sandi Baru (minimal 10 karakter)"
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Isian
              label="Konfirmasi Kata Sandi Baru"
              type="password"
              required
              minLength={10}
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <Tombol type="submit" memuat={memuat}>
                Simpan Kata Sandi Baru
              </Tombol>
              <Tombol varian="teks" type="button" onClick={() => setMode('masuk')}>
                Batal
              </Tombol>
            </div>
          </form>
        </Kartu>
      )}
    </div>
  )
}
