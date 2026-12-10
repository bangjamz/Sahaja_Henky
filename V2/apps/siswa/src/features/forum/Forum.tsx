import { Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { t } from '../../teks'

// Pemeriksa pola data pribadi sederhana di sisi klien (nomor HP, akun medsos).
const POLA_PRIBADI = /(\+62|08\d{7,}|@\w{3,}|wa\.me|instagram\.com)/i

interface Postingan {
  id: string
  penulis: string
  isi: string
  status: 'disetujui' | 'menunggu'
}

export function Forum() {
  const [daftar, setDaftar] = useState<Postingan[]>([
    {
      id: 'p1',
      penulis: 'KancilPesisir',
      isi: 'Aku biasanya bilang maaf belum bisa ikut sambil langsung ganti topik obrolan biar tetap sopan.',
      status: 'disetujui',
    },
  ])
  const [teks, setTeks] = useState('')
  const [peringatan, setPeringatan] = useState<string | null>(null)

  const kirim = () => {
    const bersih = teks.trim()
    if (!bersih) return
    if (POLA_PRIBADI.test(bersih)) {
      setPeringatan(t('forum.blokir_pribadi'))
      return
    }
    setPeringatan(null)
    const namaAktif = localStorage.getItem('sahaja.siswa.nama') || 'Sahabat'
    setDaftar((prev) => [{ id: `p-${Date.now()}`, penulis: namaAktif, isi: bersih, status: 'menunggu' }, ...prev])
    setTeks('')
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-title text-text">{t('nav.forum')}</h1>
        <p className="mt-1 text-small text-text-muted">{t('forum.subjudul')}</p>
      </div>

      <Kartu className="flex items-center gap-2 bg-primary-soft/60 py-3">
        <ShieldCheck aria-hidden className="size-5 shrink-0 text-primary-strong" />
        <p className="text-small font-semibold text-primary-strong">{t('forum.banner_aman')}</p>
      </Kartu>

      <Kartu className="flex flex-col gap-3">
        <label htmlFor="tulis-forum" className="text-body-strong text-text">
          {t('forum.tulis_label')}
        </label>
        <textarea
          id="tulis-forum"
          rows={3}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder={t('forum.tulis_placeholder')}
          className="w-full rounded-input border border-border bg-bg p-3 text-body text-text"
        />
        {peringatan && (
          <div className="rounded-input border border-caution bg-caution-soft p-3 text-small text-text">
            {peringatan}
          </div>
        )}
        <Tombol onClick={kirim}>{t('forum.kirim')}</Tombol>
      </Kartu>

      <div className="flex flex-col gap-3">
        {daftar.map((p) => (
          <Kartu key={p.id} className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-body-strong text-text">{p.penulis}</strong>
              <LabelStatus
                jenis={p.status === 'disetujui' ? 'terkirim' : 'menunggu'}
                teks={p.status === 'disetujui' ? t('forum.disetujui') : t('umum.menunggu')}
              />
            </div>
            <p className="text-body text-text">{p.isi}</p>
          </Kartu>
        ))}
      </div>
    </div>
  )
}
