import { Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useState } from 'react'
import { t } from '../../teks'

interface AntreanItem {
  id: string
  penulis: string
  kelas: string
  isi: string
  status: 'menunggu' | 'disetujui' | 'ditolak' | 'eskalasi'
}

export function Moderasi() {
  const [daftar, setDaftar] = useState<AntreanItem[]>([
    {
      id: 'm1',
      penulis: 'OmbakTenang5',
      kelas: 'Kelas 8A',
      isi: '[CONTOH] Kalau ada teman yang memaksa hal tidak nyaman, apakah kita boleh langsung cerita ke Guru BK?',
      status: 'menunggu',
    },
    {
      id: 'm2',
      penulis: 'KancilCeria8',
      kelas: 'Kelas 8A',
      isi: '[CONTOH] Menurutku info dari Puskesmas PKPR lebih jelas daripada komentar media sosial.',
      status: 'menunggu',
    },
  ])

  const ubah = (id: string, status: AntreanItem['status']) => {
    setDaftar((prev) => prev.map((it) => (it.id === id ? { ...it, status } : it)))
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-title text-text">{t('nav.moderasi')}</h1>
        <p className="mt-1 text-small text-text-muted">
          Pra-moderasi forum kelas. Postingan siswa baru tampil di kelas setelah Anda setujui.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {daftar.map((item) => (
          <Kartu key={item.id} className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <strong className="text-body-strong text-text">{item.penulis}</strong>
                <span className="ml-2 text-small text-text-muted">{item.kelas}</span>
              </div>
              <LabelStatus
                jenis={item.status === 'disetujui' ? 'terkirim' : 'menunggu'}
                teks={item.status === 'disetujui' ? 'Disetujui' : item.status === 'ditolak' ? 'Ditolak' : item.status === 'eskalasi' ? 'Dieskalasi ke Guru BK' : 'Menunggu'}
              />
            </div>
            <p className="text-body text-text">{item.isi}</p>
            <div className="flex flex-wrap gap-2">
              <Tombol onClick={() => ubah(item.id, 'disetujui')}>Setujui</Tombol>
              <Tombol varian="kedua" onClick={() => ubah(item.id, 'ditolak')}>
                Tolak dengan catatan
              </Tombol>
              <Tombol varian="teks" onClick={() => ubah(item.id, 'eskalasi')}>
                Tandai Eskalasi (L15)
              </Tombol>
            </div>
          </Kartu>
        ))}
      </div>
    </div>
  )
}
