import { Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useEffect, useRef } from 'react'
import { t } from '../../teks'

export function AnalisisStatistik() {
  const kanvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const c = kanvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, c.width, c.height)

    const batang = [
      { label: 'PG Pre Eksp', val: 12.6, warna: '#94D2D1' },
      { label: 'PG Post Eksp', val: 22.4, warna: '#006766' },
      { label: 'PG Post Kon', val: 14.2, warna: '#9FB3C8' },
      { label: 'SK Pre Eksp', val: 31.2, warna: '#93B4F2' },
      { label: 'SK Post Eksp', val: 43.1, warna: '#2D6CDF' },
      { label: 'SK Post Kon', val: 33.7, warna: '#CBD5E1' },
    ]
    batang.forEach((b, i) => {
      const x = 24 + i * 74
      const h = (b.val / 50) * 140
      const y = 172 - h
      ctx.fillStyle = b.warna
      ctx.fillRect(x, y, 48, h)
      ctx.fillStyle = '#1F2933'
      ctx.font = 'bold 11px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(String(b.val).replace('.', ','), x + 24, y - 6)
      ctx.font = '10px sans-serif'
      ctx.fillText(b.label, x + 24, 192)
    })
  }, [])

  const unduhGrafik = () => {
    const c = kanvasRef.current
    if (!c) return
    const a = document.createElement('a')
    a.download = 'SAHAJA_Gambar_4_10_PrePost_CONTOH.png'
    a.href = c.toDataURL('image/png')
    a.click()
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-title text-text">{t('nav.statistik')}</h1>
          <p className="mt-1 text-small text-text-muted">{t('riset.statistik_sub')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LabelStatus jenis="menunggu" teks={t('riset.penanda_contoh')} />
          <Tombol varian="kedua" onClick={unduhGrafik}>
            {t('riset.unduh_png')}
          </Tombol>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 desktop:grid-cols-2">
        <Kartu className="overflow-x-auto">
          <h2 className="mb-3 text-heading text-text">Uji Asumsi ANCOVA (Tabel 4.28)</h2>
          <table className="w-full border-collapse text-left text-small">
            <thead>
              <tr className="bg-[#F2F2F2] text-text">
                <th className="border border-border px-3 py-2">Uji</th>
                <th className="border border-border px-3 py-2">Pengetahuan (M)</th>
                <th className="border border-border px-3 py-2">Sikap (Y)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-border px-3 py-2">Shapiro-Wilk Residual</td>
                <td className="border border-border px-3 py-2">W = 0,984 (p = 0,142)</td>
                <td className="border border-border px-3 py-2">W = 0,981 (p = 0,094)</td>
              </tr>
              <tr>
                <td className="border border-border px-3 py-2">Levene Homogenitas</td>
                <td className="border border-border px-3 py-2">F = 1,12 (p = 0,291)</td>
                <td className="border border-border px-3 py-2">F = 0,88 (p = 0,349)</td>
              </tr>
              <tr>
                <td className="border border-border px-3 py-2">Homogeneity of Slopes</td>
                <td className="border border-border px-3 py-2">F = 0,74 (p = 0,391)</td>
                <td className="border border-border px-3 py-2">F = 0,63 (p = 0,428)</td>
              </tr>
            </tbody>
          </table>
        </Kartu>

        <Kartu>
          <h2 className="mb-3 text-heading text-text">Grafik Pretest ke Posttest (Gambar 4.10)</h2>
          <canvas
            ref={kanvasRef}
            width={480}
            height={210}
            className="h-auto w-full rounded-input border border-border bg-surface"
          />
        </Kartu>
      </div>

      <Kartu className="overflow-x-auto">
        <h2 className="mb-3 text-heading text-text">Uji Hipotesis H1, H2 (ANCOVA dan Quade) serta H3 (PROCESS Model 4)</h2>
        <table className="w-full border-collapse text-left text-small">
          <thead>
            <tr className="bg-[#F2F2F2] text-text">
              <th className="border border-border px-3 py-2">Hipotesis</th>
              <th className="border border-border px-3 py-2">Hasil Utama [CONTOH]</th>
              <th className="border border-border px-3 py-2">Verifikasi Tambahan</th>
              <th className="border border-border px-3 py-2">Kesimpulan</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-border px-3 py-2 font-semibold">H1: Pengetahuan IMS</td>
              <td className="border border-border px-3 py-2">ANCOVA F = 184,32 (p &lt; 0,001), partial eta sq = 0,553</td>
              <td className="border border-border px-3 py-2">Quade F = 169,80 (p &lt; 0,001)</td>
              <td className="border border-border px-3 py-2 font-semibold text-success-strong">Diterima</td>
            </tr>
            <tr>
              <td className="border border-border px-3 py-2 font-semibold">H2: Sikap Pencegahan</td>
              <td className="border border-border px-3 py-2">ANCOVA F = 128,45 (p &lt; 0,001), partial eta sq = 0,463</td>
              <td className="border border-border px-3 py-2">Quade F = 119,12 (p &lt; 0,001)</td>
              <td className="border border-border px-3 py-2 font-semibold text-success-strong">Diterima</td>
            </tr>
            <tr>
              <td className="border border-border px-3 py-2 font-semibold">H3: Mediasi Pengetahuan</td>
              <td className="border border-border px-3 py-2">Indirect b = 6,43, Boot IK 95% [5,31 ; 7,59]</td>
              <td className="border border-border px-3 py-2">Bootstrap 5.000, proporsi 68,0%</td>
              <td className="border border-border px-3 py-2 font-semibold text-success-strong">Mediasi Parsial</td>
            </tr>
          </tbody>
        </table>
      </Kartu>
    </div>
  )
}
