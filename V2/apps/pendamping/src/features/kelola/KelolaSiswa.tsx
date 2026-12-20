import { Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useEffect, useState } from 'react'
import { Tautan } from '../../app/Tautan'
import { t } from '../../teks'
import { ambilTokenStaf, headerAuthStaf } from '../auth/authStore'

interface ItemConsent {
  id: number
  consent_code: string
  student_id: number
  resp_code: string | null
  student_status: string | null
  pseudonym: string | null
  parent_name: string
  parent_email: string
  student_name: string
  relation: string
  school_name: string
  class_name: string
  agreed_at: string
  tautan_cetak_bukti: string
}

interface KartuBulk {
  student_name: string
  school_name: string
  class_name: string
  resp_code: string
  consent_code: string
  kode_aktivasi: string
}

export function KelolaSiswa() {
  const token = ambilTokenStaf()
  const [daftar, setDaftar] = useState<ItemConsent[]>([])
  const [pesan, setPesan] = useState<string | null>(null)
  const [galat, setGalat] = useState<string | null>(null)
  const [tampilBulk, setTampilBulk] = useState(false)
  const [teksBulk, setTeksBulk] = useState(
    'Andi Saputra, SMPN 1 Pati, 8A, Ibu Rina, rina@contoh.id\nSiti Rahma, SMPN 1 Pati, 8A, Bapak Budi, budi@contoh.id',
  )
  const [kartuBulk, setKartuBulk] = useState<KartuBulk[]>([])
  const [memuatBulk, setMemuatBulk] = useState(false)
  const tautanL02 = `${window.location.origin}/izin-orangtua`

  const [segarkan, setSegarkan] = useState(0)

  useEffect(() => {
    if (!token) return
    let batal = false
    async function ambil() {
      try {
        const res = await fetch('/api/staf/izin-orangtua', { headers: headerAuthStaf() })
        if (batal || !res.ok) return
        const data = (await res.json()) as { daftar: ItemConsent[] }
        setDaftar(data.daftar ?? [])
      } catch {
        if (!batal) setGalat('Gagal memuat daftar izin orang tua dari server.')
      }
    }
    void ambil()
    return () => {
      batal = true
    }
  }, [token, segarkan])

  async function salinTautanL02() {
    try {
      await navigator.clipboard.writeText(tautanL02)
      setPesan('Tautan Izin Orang Tua (L02) berhasil disalin. Silakan bagikan ke grup orang tua.')
    } catch {
      setPesan(`Tautan Izin Orang Tua (L02): ${tautanL02}`)
    }
  }

  async function resetPinSiswa(studentId: number, respCode: string | null) {
    setGalat(null)
    try {
      const res = await fetch(`/api/staf/siswa/${studentId}/reset-pin`, {
        method: 'POST',
        headers: headerAuthStaf(),
      })
      const data = (await res.json()) as { kode_aktivasi_baru?: string; message?: string }
      if (!res.ok) {
        throw new Error(data.message ?? 'Gagal mereset PIN siswa.')
      }
      setPesan(
        `PIN siswa ${respCode ?? studentId} diatur ulang. Berikan kode aktivasi baru ini: ${data.kode_aktivasi_baru ?? ''}`,
      )
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal mereset PIN siswa.')
    }
  }

  async function prosesBulk() {
    if (!token) {
      setGalat('Silakan masuk sebagai Admin atau Peneliti untuk melakukan impor massal.')
      return
    }
    const baris = teksBulk
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        const [
          student_name = '',
          school_name = '',
          class_name = '',
          parent_name = '',
          parent_email = '',
          relation = '',
          bukti_l02 = '',
          tanggal_l02 = '',
        ] = line.split(/[,;\t]/).map((s) => s.trim())
        return {
          student_name,
          school_name,
          class_name,
          parent_name,
          parent_email: parent_email || undefined,
          relation,
          bukti_l02,
          tanggal_l02,
        }
      })

    if (baris.length === 0) {
      setGalat(
        'Format minimal per baris: Nama Siswa, Nama Sekolah, Kelas, Nama Orang Tua, Email Wali, Hubungan (ibu/ayah/wali), Nomor Bukti L02, Tanggal Izin (YYYY-MM-DD).',
      )
      return
    }

    setMemuatBulk(true)
    setGalat(null)
    setPesan(null)
    try {
      const res = await fetch('/api/staf/siswa/bulk', {
        method: 'POST',
        headers: headerAuthStaf(),
        body: JSON.stringify({ baris }),
      })
      const data = (await res.json()) as {
        total_dibuat?: number
        kartu?: KartuBulk[]
        message?: string
      }
      if (!res.ok) {
        throw new Error(data.message ?? 'Gagal melakukan impor massal siswa.')
      }
      setKartuBulk(data.kartu ?? [])
      setPesan(
        `Berhasil mendaftarkan ${data.total_dibuat ?? 0} siswa sekaligus. Kartu kode siap dicetak di bawah.`,
      )
      setSegarkan((n) => n + 1)
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal impor massal.')
    } finally {
      setMemuatBulk(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-title text-text">{t('nav.siswa')}</h1>
          <p className="mt-1 text-small text-text-muted">
            Daftar persetujuan orang tua (Informed Consent L02), impor massal (bulk) siswa, bukti
            cetak KEPK, dan reset PIN siswa.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Tombol varian="kedua" onClick={() => setTampilBulk((v) => !v)}>
            {tampilBulk ? 'Tutup Impor Massal (Bulk)' : 'Impor Massal Siswa (Bulk)'}
          </Tombol>
          <Tombol varian="kedua" onClick={() => void salinTautanL02()}>
            Salin Tautan Izin Orang Tua
          </Tombol>
          <a
            href="/izin-orangtua"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-touch items-center rounded-button bg-primary-strong px-4 text-small font-semibold text-white"
          >
            Buka Form L02
          </a>
        </div>
      </div>

      {tampilBulk && (
        <Kartu className="flex flex-col gap-3">
          <h2 className="text-subtitle text-text">
            Impor Massal (Bulk) Siswa dengan Persetujuan Orang Tua
          </h2>
          <p className="text-small text-text-muted">
            Tempel daftar dari Excel atau CSV (satu siswa per baris, dipisah koma atau tab):{' '}
            <strong>
              Nama Siswa, Nama Sekolah, Kelas, Nama Orang Tua, Email Wali, Hubungan (ibu/ayah/wali),
              Nomor Bukti L02, Tanggal Izin (YYYY-MM-DD)
            </strong>
            .
          </p>
          <textarea
            rows={5}
            value={teksBulk}
            onChange={(e) => setTeksBulk(e.target.value)}
            className="w-full rounded-input border border-border bg-surface p-3 font-mono text-small text-text"
          />
          <div className="flex flex-wrap gap-2">
            <Tombol memuat={memuatBulk} onClick={() => void prosesBulk()}>
              Daftarkan Semua Siswa dan Buat Kode Aktivasi
            </Tombol>
            {kartuBulk.length > 0 && (
              <Tombol varian="kedua" onClick={() => window.print()}>
                Cetak Kartu Kode ({kartuBulk.length} siswa)
              </Tombol>
            )}
          </div>
          {kartuBulk.length > 0 && (
            <div className="grid grid-cols-1 gap-3 pt-2 tablet:grid-cols-2 desktop:grid-cols-4">
              {kartuBulk.map((k) => (
                <div
                  key={k.resp_code}
                  className="rounded-card border-2 border-dashed border-primary-strong bg-bg p-3 text-center"
                >
                  <div className="text-label font-semibold text-text-muted">
                    {k.school_name} · {k.class_name}
                  </div>
                  <div className="mt-1 font-bold text-text">{k.student_name}</div>
                  <div className="my-2 rounded-button bg-surface py-1.5 text-heading font-extrabold tracking-widest text-primary-strong">
                    {k.kode_aktivasi}
                  </div>
                  <div className="text-label text-text-muted">Kode: {k.resp_code}</div>
                </div>
              ))}
            </div>
          )}
        </Kartu>
      )}

      {pesan && <LabelStatus jenis="terkirim" teks={pesan} />}
      {galat && <LabelStatus jenis="menunggu" teks={galat} />}

      {!token && (
        <Kartu className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-small text-text-muted">
            Masuk sebagai Peneliti atau Super Admin untuk melihat nama orang tua, email, dan
            mencetak bukti L02 yang masuk.
          </p>
          <Tautan
            href="/akun"
            className="inline-flex min-h-touch items-center rounded-button bg-primary-strong px-4 text-small font-semibold text-white"
          >
            Masuk Akun Staf
          </Tautan>
        </Kartu>
      )}

      <Kartu className="min-w-0 overflow-x-auto">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-subtitle text-text">
            Persetujuan Orang Tua (L02) Tercatat ({daftar.length})
          </h2>
          {token && (
            <Tombol varian="teks" onClick={() => setSegarkan((n) => n + 1)}>
              Muat Ulang
            </Tombol>
          )}
        </div>
        <table className="w-full border-collapse text-left text-small">
          <thead>
            <tr className="bg-[#F2F2F2] text-text">
              <th className="border border-border px-3 py-2">Kode / Bukti L02</th>
              <th className="border border-border px-3 py-2">Siswa dan Sekolah</th>
              <th className="border border-border px-3 py-2">Orang Tua dan Email</th>
              <th className="border border-border px-3 py-2">Status Akun Anak</th>
              <th className="border border-border px-3 py-2">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {daftar.map((item) => (
              <tr key={item.id}>
                <td className="border border-border px-3 py-2">
                  <div className="font-semibold">{item.resp_code ?? '-'}</div>
                  <div className="text-label text-text-muted">{item.consent_code}</div>
                </td>
                <td className="border border-border px-3 py-2">
                  <div className="font-semibold">{item.student_name}</div>
                  <div className="text-label text-text-muted">
                    {item.school_name} / Kelas {item.class_name}
                  </div>
                </td>
                <td className="border border-border px-3 py-2">
                  <div>{item.parent_name}</div>
                  <div className="text-label text-text-muted">{item.parent_email}</div>
                </td>
                <td className="border border-border px-3 py-2">
                  <span className="font-semibold text-success-strong">
                    {item.student_status === 'active'
                      ? `Aktif (${item.pseudonym ?? '-'})`
                      : 'Menunggu aktivasi anak'}
                  </span>
                </td>
                <td className="border border-border px-3 py-2">
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={item.tautan_cetak_bukti}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-touch items-center rounded-button border border-border px-3 text-label font-semibold text-primary-strong hover:bg-bg"
                    >
                      Cetak Bukti L02
                    </a>
                    <Tombol
                      varian="teks"
                      onClick={() => void resetPinSiswa(item.student_id, item.resp_code)}
                    >
                      Reset PIN
                    </Tombol>
                  </div>
                </td>
              </tr>
            ))}
            {daftar.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="border border-border px-3 py-4 text-center text-text-muted"
                >
                  Belum ada persetujuan orang tua digital (L02) yang masuk. Bagikan tautan{' '}
                  {tautanL02} untuk memulai.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Kartu>
    </div>
  )
}
