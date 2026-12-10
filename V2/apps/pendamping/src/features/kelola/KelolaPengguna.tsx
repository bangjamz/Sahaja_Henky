import { Isian, Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useEffect, useState, type FormEvent } from 'react'
import { Tautan } from '../../app/Tautan'
import { ambilTokenStaf, headerAuthStaf, type PeranStaf } from '../auth/authStore'

interface ItemStaf {
  id: number
  name: string
  email: string
  roles: PeranStaf[]
}

const PILIHAN_PERAN = [
  { nilai: 'researcher_pii', label: 'Peneliti Utama (Akses PII dan Cetak L02)' },
  { nilai: 'researcher', label: 'Peneliti (Anonim, Statistik, Ekspor)' },
  { nilai: 'facilitator', label: 'Fasilitator Kelas' },
  { nilai: 'counselor', label: 'Guru BK / Konselor (Eskalasi L15)' },
  { nilai: 'school_admin', label: 'Admin Sekolah' },
  { nilai: 'program_admin', label: 'Admin Program' },
  { nilai: 'super_admin', label: 'Super Admin' },
]

export function KelolaPengguna() {
  const token = ambilTokenStaf()
  const [daftar, setDaftar] = useState<ItemStaf[]>([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('researcher_pii')
  const [password, setPassword] = useState('')
  const [pesan, setPesan] = useState<string | null>(null)
  const [galat, setGalat] = useState<string | null>(null)
  const [memuat, setMemuat] = useState(false)

  const [segarkan, setSegarkan] = useState(0)

  useEffect(() => {
    if (!token) return
    let batal = false
    async function ambil() {
      try {
        const res = await fetch('/api/staf', { headers: headerAuthStaf() })
        if (batal) return
        if (!res.ok) {
          const d = (await res.json()) as { message?: string }
          setGalat(d.message ?? 'Hanya Super Admin atau Admin Program yang dapat melihat daftar staf.')
          return
        }
        const data = (await res.json()) as { staf: ItemStaf[] }
        setDaftar(data.staf ?? [])
      } catch {
        if (!batal) setGalat('Gagal memuat daftar staf dari server.')
      }
    }
    void ambil()
    return () => {
      batal = true
    }
  }, [token, segarkan])

  async function tambahStaf(e: FormEvent) {
    e.preventDefault()
    setMemuat(true)
    setGalat(null)
    setPesan(null)
    try {
      const res = await fetch('/api/staf', {
        method: 'POST',
        headers: headerAuthStaf(),
        body: JSON.stringify({
          name,
          email,
          role,
          scope_type: 'platform',
          password: password.trim() || undefined,
        }),
      })
      const data = (await res.json()) as {
        email?: string
        sandi_sementara?: string | null
        message?: string
      }
      if (!res.ok) {
        throw new Error(data.message ?? 'Gagal menambahkan akun staf.')
      }
      setPesan(
        data.sandi_sementara
          ? `Akun ${data.email} dibuat. Catat sandi sementara sekarang: ${data.sandi_sementara}`
          : `Peran baru ditambahkan ke akun ${data.email}.`,
      )
      setName('')
      setEmail('')
      setPassword('')
      setSegarkan((n) => n + 1)
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal menyimpan akun staf.')
    } finally {
      setMemuat(false)
    }
  }

  if (!token) {
    return (
      <Kartu className="flex max-w-xl flex-col gap-3">
        <h1 className="text-title text-text">Kelola Staf dan Peran</h1>
        <p className="text-small text-text-muted">
          Silakan masuk sebagai Super Admin atau Admin Program terlebih dahulu untuk menambah peneliti, fasilitator, atau guru BK.
        </p>
        <div>
          <Tautan
            href="/akun"
            className="inline-flex min-h-touch items-center rounded-button bg-primary-strong px-4 font-semibold text-white"
          >
            Masuk Akun Staf
          </Tautan>
        </div>
      </Kartu>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-title text-text">Kelola Staf dan Peran</h1>
        <p className="mt-1 text-small text-text-muted">
          Akun staf dibuat khusus oleh Super Admin atau Admin Program agar akses data penelitian tetap terkendali.
        </p>
      </div>

      {pesan && <LabelStatus jenis="terkirim" teks={pesan} />}
      {galat && <LabelStatus jenis="menunggu" teks={galat} />}

      <Kartu>
        <h2 className="text-subtitle text-text">Tambah Akun Staf Baru</h2>
        <form onSubmit={(e) => void tambahStaf(e)} className="mt-3 grid gap-3 md:grid-cols-2">
          <Isian
            label="Nama Lengkap"
            required
            placeholder="Contoh: dr. Henky Yoga Prasetya"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Isian
            label="Email Staf"
            type="email"
            required
            placeholder="nama@appsahaja.my.id"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <label className="flex flex-col gap-1 text-small font-semibold text-text">
            Peran
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="min-h-touch rounded-button border border-border bg-surface px-3 text-body font-normal text-text"
            >
              {PILIHAN_PERAN.map((p) => (
                <option key={p.nilai} value={p.nilai}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <Isian
            label="Kata Sandi Awal (kosongkan untuk acak otomatis)"
            type="password"
            minLength={10}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="md:col-span-2">
            <Tombol type="submit" memuat={memuat}>
              Simpan Akun Staf
            </Tombol>
          </div>
        </form>
      </Kartu>

      <Kartu className="min-w-0 overflow-x-auto">
        <h2 className="mb-3 text-subtitle text-text">Daftar Staf Terdaftar ({daftar.length})</h2>
        <table className="w-full border-collapse text-left text-small">
          <thead>
            <tr className="bg-[#F2F2F2] text-text">
              <th className="border border-border px-3 py-2">Nama</th>
              <th className="border border-border px-3 py-2">Email</th>
              <th className="border border-border px-3 py-2">Peran Aktif</th>
            </tr>
          </thead>
          <tbody>
            {daftar.map((u) => (
              <tr key={u.id}>
                <td className="border border-border px-3 py-2 font-semibold">{u.name}</td>
                <td className="border border-border px-3 py-2">{u.email}</td>
                <td className="border border-border px-3 py-2">
                  {u.roles.map((r) => r.role).join(', ') || '-'}
                </td>
              </tr>
            ))}
            {daftar.length === 0 && (
              <tr>
                <td colSpan={3} className="border border-border px-3 py-4 text-center text-text-muted">
                  Belum ada data staf yang dimuat.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Kartu>
    </div>
  )
}
