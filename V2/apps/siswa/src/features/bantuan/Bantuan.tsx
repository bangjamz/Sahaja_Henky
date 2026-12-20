import { Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { HeartHandshake, Phone, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { t } from '../../teks'

export function Bantuan() {
  const [terkirim, setTerkirim] = useState(false)

  const [pesan, setPesan] = useState('')
  const [sibuk, setSibuk] = useState(false)
  async function kirim() {
    setSibuk(true)
    try {
      const r = await fetch('/api/siswa/bantuan', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: 'Bearer ' + localStorage.getItem('sahaja.siswa.token'),
        },
      })
      if (!r.ok || !(await r.json()).data?.id) throw Error()
      setPesan('')
      setTerkirim(true)
    } catch {
      setPesan('Belum ada konfirmasi. Temui guru BK secara langsung.')
    } finally {
      setSibuk(false)
    }
  }
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-title text-text">{t('bantuan.judul')}</h1>
        <p className="mt-1 text-small text-text-muted">{t('bantuan.pengantar')}</p>
      </div>

      <Kartu className="flex flex-col gap-3 bg-primary-soft/45">
        <div className="flex items-center gap-2 text-primary-strong">
          <HeartHandshake aria-hidden className="size-5" />
          <h2 className="text-heading text-text">{t('bantuan.bk_judul')}</h2>
        </div>
        <p className="text-small text-text-muted">{t('bantuan.bk_ket')}</p>
        <p>
          Jika kamu perlu bantuan segera, temui orang dewasa tepercaya sekarang. Jangan menunggu
          balasan aplikasi.
        </p>
        <p role="alert">{pesan}</p>
        <Tombol disabled={sibuk || terkirim} onClick={() => void kirim()}>
          {t('beranda.bicara_guru')}
        </Tombol>
        {terkirim && (
          <LabelStatus
            jenis="terkirim"
            teks={'Permintaan tercatat di sistem. Guru belum tentu sudah membacanya.'}
          />
        )}
      </Kartu>

      <Kartu className="flex items-start gap-3">
        <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-secondary" />
        <div>
          <h2 className="text-body-strong text-text">{t('bantuan.pkpr_judul')}</h2>
          <p className="mt-1 text-small text-text-muted">{t('bantuan.pkpr_ket')}</p>
        </div>
      </Kartu>

      <Kartu className="flex items-start gap-3">
        <Phone aria-hidden className="mt-0.5 size-5 shrink-0 text-primary-strong" />
        <div>
          <h2 className="text-body-strong text-text">{t('bantuan.sapa_judul')}</h2>
          <p className="mt-1 text-small text-text-muted">{t('bantuan.sapa_ket')}</p>
        </div>
      </Kartu>
    </div>
  )
}
