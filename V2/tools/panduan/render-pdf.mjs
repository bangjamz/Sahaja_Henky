import { execFileSync } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const GAMBAR_DIR = path.join(__dirname, 'gambar')
export const OUTPUT_LOKAL_DIR = path.join(__dirname, 'hasil')
export const OUTPUT_DRIVE_DIR = '/Users/bangjamz/Downloads/ClaudeOS/Disertasi/Henky/05 App Development/Panduan'
const LOGO_DIR = path.resolve(__dirname, '../../backend/public/logo-sertifikat')
const ASET_DIR = path.resolve(__dirname, '../../apps/siswa/public/aset')

async function fileKeDataUri(fullPath) {
  const buf = await fs.readFile(fullPath)
  const ext = path.extname(fullPath).toLowerCase() === '.jpg' ? 'jpeg' : 'png'
  return `data:image/${ext};base64,${buf.toString('base64')}`
}

/**
 * Memuat aset resmi untuk halaman sampul (logo UNNES, Kemdikbud, Kemenkes,
 * serta ilustrasi pesisir dan maskot Saja dan Haja).
 */
export async function muatAsetCover() {
  return {
    logoSahaja: await fileKeDataUri(path.join(LOGO_DIR, 'logo-sahaja.png')),
    unnes: await fileKeDataUri(path.join(LOGO_DIR, 'unnes.png')),
    kemdikbud: await fileKeDataUri(path.join(LOGO_DIR, 'kemdikbud.png')),
    kemenkes: await fileKeDataUri(path.join(LOGO_DIR, 'kemenkes.png')),
    saja: await fileKeDataUri(path.join(ASET_DIR, 'maskot-saja.png')),
    haja: await fileKeDataUri(path.join(ASET_DIR, 'maskot-haja.png')),
    pesisir: await fileKeDataUri(path.join(ASET_DIR, 'panggung-pesisir.png')),
  }
}

/**
 * Menghasilkan HTML halaman sampul bergaya ramah remaja SAHAJA dengan
 * logo institusi di atas dan aksen warna khas per buku.
 */
export function buatCoverHtml({
  tema = 'peneliti',
  labelBuku,
  judul,
  subjudul,
  metaBaris = [],
  kakiBaris = [],
  aset,
}) {
  const metaHtml = metaBaris
    .map((m) => `<div class="cover-meta-row"><span class="cover-meta-k">${m.k}</span><span class="cover-meta-v">${m.v}</span></div>`)
    .join('')
  const kakiHtml = kakiBaris.join('<br/>')

  return `
  <section class="cover tema-${tema}">
    <div class="cover-band"></div>
    <div class="cover-top">
      <div class="cover-brand">
        <div class="cover-logo">
          <img src="${aset.logoSahaja}" alt="Logo SAHAJA" />
        </div>
        <div>
          <div class="cover-brand-name">SAHAJA</div>
          <div class="cover-brand-sub">Sahabat Remaja Jaga Diri</div>
        </div>
      </div>
      <div class="cover-inst-logos">
        <img src="${aset.unnes}" alt="Logo UNNES" />
        <img src="${aset.kemdikbud}" alt="Logo Kemdikbud" />
        <img src="${aset.kemenkes}" alt="Logo Kemenkes" />
      </div>
    </div>

    <div class="cover-hero-card">
      <img class="cover-hero-bg" src="${aset.pesisir}" alt="Ilustrasi Pesisir SAHAJA" />
      <div class="cover-hero-mascots">
        <div class="cover-mascot-pill">
          <img src="${aset.saja}" alt="Maskot Saja" />
          <span>Saja · Teman Belajar</span>
        </div>
        <div class="cover-mascot-pill">
          <img src="${aset.haja}" alt="Maskot Haja" />
          <span>Haja · Teman Refleksi</span>
        </div>
      </div>
    </div>

    <div class="cover-main">
      <div class="cover-pill">${labelBuku}</div>
      <h1 class="cover-title">${judul}</h1>
      <p class="cover-subtitle">${subjudul}</p>
      <div class="cover-meta-box">${metaHtml}</div>
    </div>

    <div class="cover-footer">${kakiHtml}</div>
  </section>`
}

/**
 * Mengubah gambar lokal PNG menjadi data URI base64 agar selalu tampil 100% stabil di PDF.
 */
export async function gambarDataUri(namaFile) {
  const fullPath = path.join(GAMBAR_DIR, namaFile)
  const buf = await fs.readFile(fullPath)
  const ext = path.extname(namaFile).toLowerCase() === '.jpg' ? 'jpeg' : 'png'
  return `data:image/${ext};base64,${buf.toString('base64')}`
}

/**
 * Memastikan tidak ada ampersand (di luar entitas HTML/URL) atau em dash pada teks buku.
 */
export function cekAturanTeks(html, namaBuku) {
  const tanpaStyleScript = html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/src="data:[^"]+"/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(nbsp|lt|gt|quot|apos|copy|middot|times|ndash|#\d+);/gi, ' ')
  const adaEmDash = tanpaStyleScript.includes('\u2014')
  const adaAmp = /\s&\s/.test(tanpaStyleScript)
  if (adaEmDash) {
    throw new Error(`[PELANGGARAN] Ditemukan em dash pada ${namaBuku}`)
  }
  if (adaAmp) {
    throw new Error(`[PELANGGARAN] Ditemukan simbol ampersand pada ${namaBuku}`)
  }
}

/**
 * Menghasilkan CSS dasar resmi sesuai standar penulisan Dr. Indra Surya Permana:
 * - Tanpa garis pemisah horizontal (<hr> / border-bottom heading)
 * - Paragraf justified, spasi 1,5
 * - Header tabel abu-abu muda netral (#F2F2F2), caption tabel di atas, caption gambar di bawah
 */
export function cssDasar(ukuran = 'A4') {
  const isA5 = ukuran === 'A5'
  const marginV = isA5 ? '14mm' : '22mm'
  const marginH = isA5 ? '13mm' : '22mm'
  const bodySize = isA5 ? '9.2pt' : '10.3pt'
  const h1Size = isA5 ? '14.5pt' : '17pt'
  const h2Size = isA5 ? '11.2pt' : '12.5pt'
  const h3Size = isA5 ? '9.8pt' : '10.8pt'

  return `
    @page {
      size: ${ukuran} portrait;
      margin: ${marginV} ${marginH} ${marginV} ${marginH};
    }
    @page :first {
      margin: 0;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      font-size: ${bodySize};
      line-height: 1.55;
      color: #1E293B;
      background: #FFFFFF;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    /* Halaman Sampul (Cover) Ceria Khas SAHAJA dengan 3 Aksen Warna Berbeda */
    .cover {
      width: 100%;
      height: ${isA5 ? '210mm' : '297mm'};
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: ${isA5 ? '11mm 12mm 11mm 12mm' : '16mm 20mm 16mm 20mm'};
      background: #F8FAFC;
      color: #0F172A;
      page-break-after: always;
      overflow: hidden;
    }
    .cover.tema-peneliti {
      --c-primary: #1D4ED8;
      --c-dark: #1E3A8A;
      --c-soft: #DBEAFE;
      --c-bg: #F4F7FC;
      --c-accent: #2563EB;
      background: linear-gradient(180deg, #EFF6FF 0%, #FFFFFF 48%, #F4F7FC 100%);
    }
    .cover.tema-pendamping {
      --c-primary: #0F766E;
      --c-dark: #115E59;
      --c-soft: #CCFBF1;
      --c-bg: #F0FDFA;
      --c-accent: #0D9488;
      background: linear-gradient(180deg, #F0FDFA 0%, #FFFFFF 48%, #ECFDF5 100%);
    }
    .cover.tema-siswa {
      --c-primary: #EA580C;
      --c-dark: #C2410C;
      --c-soft: #FFEDD5;
      --c-bg: #FFFBEB;
      --c-accent: #F59E0B;
      background: linear-gradient(180deg, #FFF7ED 0%, #FFFFFF 48%, #FEF3C7 100%);
    }
    .cover-band {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: ${isA5 ? '30mm' : '42mm'};
      background: linear-gradient(135deg, var(--c-dark) 0%, var(--c-primary) 65%, var(--c-accent) 100%);
      border-bottom-left-radius: ${isA5 ? '22px' : '32px'};
      border-bottom-right-radius: ${isA5 ? '22px' : '32px'};
      z-index: 1;
    }
    .cover-top {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .cover-brand {
      display: flex;
      align-items: center;
      gap: ${isA5 ? '8px' : '11px'};
    }
    .cover-logo {
      width: ${isA5 ? '38px' : '48px'};
      height: ${isA5 ? '38px' : '48px'};
      border-radius: 12px;
      background: #FFFFFF;
      padding: 3px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.24);
      overflow: hidden;
    }
    .cover-logo img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }
    .cover-brand-name {
      font-weight: 800;
      font-size: ${isA5 ? '12pt' : '15pt'};
      letter-spacing: 0.06em;
      color: #FFFFFF;
    }
    .cover-brand-sub {
      font-size: ${isA5 ? '7.2pt' : '8.8pt'};
      color: rgba(255, 255, 255, 0.9);
    }
    .cover-inst-logos {
      display: flex;
      align-items: center;
      gap: ${isA5 ? '7px' : '10px'};
      background: rgba(255, 255, 255, 0.96);
      padding: ${isA5 ? '5px 9px' : '7px 13px'};
      border-radius: 999px;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.16);
    }
    .cover-inst-logos img {
      height: ${isA5 ? '20px' : '28px'};
      width: auto;
      object-fit: contain;
      display: block;
    }
    .cover-hero-card {
      position: relative;
      z-index: 2;
      margin-top: ${isA5 ? '8mm' : '12mm'};
      border-radius: ${isA5 ? '16px' : '20px'};
      overflow: hidden;
      border: 2px solid var(--c-soft);
      background: #FFFFFF;
      box-shadow: 0 10px 26px rgba(15, 23, 42, 0.1);
    }
    .cover-hero-bg {
      width: 100%;
      height: ${isA5 ? '36mm' : '54mm'};
      object-fit: cover;
      object-position: center 45%;
      display: block;
    }
    .cover-hero-mascots {
      display: flex;
      justify-content: center;
      gap: ${isA5 ? '10px' : '18px'};
      padding: ${isA5 ? '0 10px 10px 10px' : '0 18px 14px 18px'};
      margin-top: ${isA5 ? '-16mm' : '-22mm'};
      position: relative;
      z-index: 3;
    }
    .cover-mascot-pill {
      background: #FFFFFF;
      border: 1.5px solid var(--c-soft);
      border-radius: ${isA5 ? '13px' : '16px'};
      padding: ${isA5 ? '6px 10px' : '8px 14px'};
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.12);
      min-width: ${isA5 ? '42%' : '36%'};
    }
    .cover-mascot-pill img {
      width: ${isA5 ? '52px' : '78px'};
      height: ${isA5 ? '52px' : '78px'};
      object-fit: contain;
      border-radius: 10px;
      background: var(--c-bg);
    }
    .cover-mascot-pill span {
      font-size: ${isA5 ? '7.5pt' : '9pt'};
      font-weight: 700;
      color: var(--c-dark);
    }
    .cover-main {
      position: relative;
      z-index: 2;
      margin: ${isA5 ? '6mm 0 auto 0' : '10mm 0 auto 0'};
    }
    .cover-pill {
      display: inline-block;
      padding: ${isA5 ? '4px 10px' : '5px 13px'};
      border-radius: 999px;
      background: var(--c-soft);
      color: var(--c-dark);
      font-size: ${isA5 ? '7.3pt' : '8.8pt'};
      font-weight: 800;
      letter-spacing: 0.04em;
      margin-bottom: ${isA5 ? '7px' : '10px'};
    }
    .cover-title {
      font-size: ${isA5 ? '17.5pt' : '24.5pt'};
      line-height: 1.18;
      font-weight: 800;
      margin: 0 0 ${isA5 ? '6px' : '10px'} 0;
      color: #0F172A;
    }
    .cover-subtitle {
      font-size: ${isA5 ? '8.8pt' : '11pt'};
      line-height: 1.5;
      color: #334155;
      margin: 0 0 ${isA5 ? '10px' : '16px'} 0;
      text-align: left;
    }
    .cover-meta-box {
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      border-left: 4px solid var(--c-primary);
      border-radius: 0 10px 10px 0;
      padding: ${isA5 ? '8px 11px' : '11px 15px'};
      font-size: ${isA5 ? '7.8pt' : '9.2pt'};
      line-height: 1.55;
      color: #1E293B;
    }
    .cover-meta-row {
      display: flex;
      gap: 6px;
      margin-bottom: 2px;
    }
    .cover-meta-row:last-child { margin-bottom: 0; }
    .cover-meta-k {
      font-weight: 700;
      color: var(--c-dark);
      min-width: ${isA5 ? '74px' : '112px'};
    }
    .cover-meta-v {
      color: #334155;
    }
    .cover-footer {
      position: relative;
      z-index: 2;
      font-size: ${isA5 ? '7.2pt' : '8.6pt'};
      color: #475569;
      line-height: 1.45;
      padding-top: 6px;
    }

    /* Struktur Bab dan Heading */
    .halaman-baru {
      page-break-before: always;
    }
    .label-bab {
      font-size: ${isA5 ? '8pt' : '9pt'};
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #1D4ED8;
      margin: 0 0 2px 0;
    }
    h1 {
      font-size: ${h1Size};
      font-weight: 800;
      color: #0F172A;
      line-height: 1.25;
      margin: 0 0 12px 0;
      page-break-after: avoid;
    }
    h2 {
      font-size: ${h2Size};
      font-weight: 700;
      color: #1E3A8A;
      line-height: 1.3;
      margin: 18px 0 8px 0;
      page-break-after: avoid;
    }
    h3 {
      font-size: ${h3Size};
      font-weight: 700;
      color: #0F172A;
      line-height: 1.35;
      margin: 12px 0 5px 0;
      page-break-after: avoid;
    }
    p {
      margin: 0 0 9px 0;
      text-align: justify;
    }
    ul, ol {
      margin: 4px 0 10px 0;
      padding-left: 18px;
    }
    li {
      margin-bottom: 4px;
      text-align: justify;
    }

    /* Daftar Isi, Daftar Gambar, Daftar Tabel */
    .daftar-list {
      list-style: none;
      padding: 0;
      margin: 8px 0 18px 0;
    }
    .daftar-item {
      display: flex;
      align-items: baseline;
      gap: 6px;
      margin-bottom: 5px;
      font-size: ${isA5 ? '8.6pt' : '9.8pt'};
    }
    .daftar-item.level-1 {
      font-weight: 700;
      color: #0F172A;
      margin-top: 7px;
    }
    .daftar-item.level-2 {
      padding-left: 16px;
      color: #334155;
    }
    .daftar-dots {
      flex: 1;
      border-bottom: 1px dotted #CBD5E1;
      transform: translateY(-3px);
    }
    .daftar-hal {
      font-variant-numeric: tabular-nums;
      font-weight: 600;
      color: #1E3A8A;
      min-width: 22px;
      text-align: right;
    }

    /* Tabel Sederhana Resmi (#F2F2F2) */
    .tabel-wrap {
      margin: 12px 0 14px 0;
      page-break-inside: avoid;
    }
    .caption-tabel {
      font-size: ${isA5 ? '8.2pt' : '9.2pt'};
      font-weight: 700;
      color: #0F172A;
      margin: 0 0 5px 0;
      text-align: left;
      page-break-after: avoid;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: ${isA5 ? '8pt' : '9.2pt'};
      line-height: 1.45;
    }
    thead { display: table-header-group; }
    th {
      background: #F2F2F2;
      color: #0F172A;
      font-weight: 700;
      text-align: left;
      padding: 6px 8px;
      border: 1px solid #CBD5E1;
    }
    td {
      padding: 6px 8px;
      border: 1px solid #CBD5E1;
      vertical-align: top;
      text-align: left;
    }

    /* Figur Tangkapan Layar Beranotasi */
    .figur {
      margin: 12px 0 14px 0;
      text-align: center;
      page-break-inside: avoid;
    }
    .figur-web img {
      width: 100%;
      max-height: 82mm;
      object-fit: contain;
      border-radius: 8px;
      border: 1px solid #CBD5E1;
      box-shadow: 0 3px 10px rgba(15, 23, 42, 0.08);
    }
    .figur-mobile-row {
      display: flex;
      justify-content: center;
      gap: ${isA5 ? '10px' : '16px'};
      align-items: flex-start;
      flex-wrap: nowrap;
    }
    .figur-mobile-col {
      flex: 0 1 auto;
      text-align: center;
    }
    .figur-mobile img {
      max-height: ${isA5 ? '82mm' : '96mm'};
      width: auto;
      max-width: 100%;
      border-radius: 14px;
      border: 2px solid #CBD5E1;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.12);
    }
    .figur-mobile-duo img {
      max-height: ${isA5 ? '70mm' : '86mm'};
      width: auto;
      max-width: 100%;
      border-radius: 12px;
      border: 2px solid #CBD5E1;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.11);
    }
    .caption-gambar {
      font-size: ${isA5 ? '8.2pt' : '9.2pt'};
      color: #334155;
      margin-top: 6px;
      margin-bottom: 4px;
      text-align: center;
      line-height: 1.45;
    }
    .caption-gambar strong {
      color: #0F172A;
    }

    /* Keterangan Angka Anotasi (Besar, Lega, Justified, Penekanan Warna) */
    .legenda-anotasi {
      margin: 8px auto 0 auto;
      text-align: justify;
      background: #F8FAFC;
      border: 1px solid #CBD5E1;
      border-left: 4px solid #1D4ED8;
      border-radius: 0 10px 10px 0;
      padding: ${isA5 ? '10px 13px' : '13px 16px'};
      font-size: ${isA5 ? '9.1pt' : '10.1pt'};
      line-height: 1.65;
      color: #1E293B;
    }
    .legenda-item {
      margin: 0 0 ${isA5 ? '6px' : '8px'} 0;
      text-align: justify;
    }
    .legenda-item:last-child {
      margin-bottom: 0;
    }
    .legenda-anotasi strong {
      color: #1E3A8A;
      font-weight: 700;
    }
    .legenda-anotasi em {
      color: #B45309;
      font-style: italic;
      font-weight: 600;
    }
    .badge-num {
      display: inline-block;
      min-width: ${isA5 ? '18px' : '20px'};
      height: ${isA5 ? '18px' : '20px'};
      line-height: ${isA5 ? '18px' : '20px'};
      text-align: center;
      border-radius: 999px;
      font-size: ${isA5 ? '8pt' : '8.5pt'};
      font-weight: 800;
      color: #FFFFFF;
      margin-right: 6px;
      vertical-align: middle;
    }
    .b-merah { background: #DC2626; }
    .b-oranye { background: #D97706; }
    .b-biru { background: #1D4ED8; }
    .b-hijau { background: #059669; }

    /* Kotak Catatan dan FAQ */
    .kotak-info {
      background: #EFF6FF;
      border-left: 3.5px solid #1D4ED8;
      border-radius: 0 8px 8px 0;
      padding: 9px 12px;
      margin: 10px 0 12px 0;
      page-break-inside: avoid;
      font-size: ${isA5 ? '8.4pt' : '9.5pt'};
    }
    .kotak-info.peringatan {
      background: #FFFBEB;
      border-left-color: #D97706;
    }
    .faq-item {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 8px;
      padding: 9px 12px;
      margin-bottom: 8px;
      page-break-inside: avoid;
    }
    .faq-q {
      font-weight: 700;
      color: #1E3A8A;
      margin: 0 0 4px 0;
      text-align: left;
    }
    .faq-a {
      margin: 0;
      color: #334155;
      text-align: justify;
    }

    /* Layout Kartu Visual Khusus Siswa (A5) */
    .kartu-langkah {
      background: #F8FAFC;
      border: 1px solid #DBEAFE;
      border-radius: 10px;
      padding: 8px 10px;
      margin-bottom: 8px;
      page-break-inside: avoid;
    }
    .grid-visual-siswa {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      align-items: start;
      justify-items: center;
      margin: 6px 0 8px 0;
      page-break-inside: avoid;
    }
    .grid-visual-siswa img {
      max-height: 76mm;
      width: auto;
      max-width: 100%;
      display: block;
      border-radius: 10px;
      border: 1.5px solid #CBD5E1;
      box-shadow: 0 3px 10px rgba(15, 23, 42, 0.1);
    }

    /* Penanda tersembunyi untuk deteksi nomor halaman otomatis 2-pass */
    .penanda-hal {
      font-size: 1px;
      line-height: 1px;
      color: rgba(255, 255, 255, 0.01);
      user-select: none;
    }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.9em;
      background: #F1F5F9;
      padding: 1px 4px;
      border-radius: 4px;
      color: #0F172A;
    }
  `
}

/**
 * Helper membuat HTML penanda tak terlihat agar pass-1 bisa melacak nomor halaman eksak.
 */
export function penanda(id) {
  return `<span class="penanda-hal">[[HAL:${id}]]</span>`
}

/**
 * Memecah baris <br/> di dalam .legenda-anotasi menjadi paragraf .legenda-item
 * agar jarak antar poin lebih lega dan rata kiri-kanan (justified).
 */
function rapikanLegenda(html) {
  return html.replace(/<div class="legenda-anotasi">([\s\S]*?)<\/div>/g, (_, isi) => {
    const bagian = isi
      .split(/<br\s*\/?>/i)
      .map((s) => s.trim())
      .filter(Boolean)
    const paragraf = bagian.map((b) => `<p class="legenda-item">${b}</p>`).join('\n')
    return `<div class="legenda-anotasi">\n${paragraf}\n</div>`
  })
}

/**
 * Render HTML ke PDF dengan 2-pass untuk mengisi nomor halaman otomatis pada
 * Daftar Isi, Daftar Gambar, dan Daftar Tabel.
 */
export async function cetakPdfDuaPass({
  namaFile,
  judulHeader,
  ukuran = 'A4',
  buatHtml,
}) {
  await fs.mkdir(OUTPUT_LOKAL_DIR, { recursive: true })
  await fs.mkdir(OUTPUT_DRIVE_DIR, { recursive: true })

  const tmpPdf = path.join(OUTPUT_LOKAL_DIR, `.pass1-${namaFile}`)
  const finalLokal = path.join(OUTPUT_LOKAL_DIR, namaFile)
  const finalDrive = path.join(OUTPUT_DRIVE_DIR, namaFile)

  const headerTemplate = `
    <div style="width:100%;font-size:7.5pt;color:#64748B;font-family:-apple-system,Segoe UI,Arial,sans-serif;padding:0 ${ukuran === 'A5' ? '13mm' : '22mm'};display:flex;justify-content:space-between;">
      <span>${judulHeader}</span>
      <span>appsahaja.my.id</span>
    </div>`
  const footerTemplate = `
    <div style="width:100%;font-size:7.5pt;color:#64748B;font-family:-apple-system,Segoe UI,Arial,sans-serif;padding:0 ${ukuran === 'A5' ? '13mm' : '22mm'};display:flex;justify-content:space-between;">
      <span>SAHAJA · Sahabat Remaja Jaga Diri</span>
      <span>Halaman <span class="pageNumber"></span> dari <span class="totalPages"></span></span>
    </div>`

  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage()

    // Pass 1: nomor halaman sementara
    const htmlPass1 = rapikanLegenda(buatHtml({}))
    cekAturanTeks(htmlPass1, namaFile)
    await page.setContent(htmlPass1, { waitUntil: 'load' })
    await page.pdf({
      path: tmpPdf,
      format: ukuran,
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate,
      footerTemplate,
      preferCSSPageSize: true,
    })

    // Ekstrak nomor halaman eksak via pdftotext
    const teks = execFileSync('pdftotext', [tmpPdf, '-'], { encoding: 'utf8' })
    const halamanList = teks.split('\f')
    const petaHalaman = {}
    halamanList.forEach((isiHalaman, idx) => {
      const noHal = idx + 1
      const regex = /\[\[HAL:([A-Za-z0-9_-]+)\]\]/g
      let m
      while ((m = regex.exec(isiHalaman)) !== null) {
        if (!petaHalaman[m[1]]) {
          petaHalaman[m[1]] = noHal
        }
      }
    })

    // Pass 2: masukkan nomor halaman eksak
    const htmlPass2 = rapikanLegenda(buatHtml(petaHalaman))
    cekAturanTeks(htmlPass2, namaFile)
    await page.setContent(htmlPass2, { waitUntil: 'load' })
    await page.pdf({
      path: finalLokal,
      format: ukuran,
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate,
      footerTemplate,
      preferCSSPageSize: true,
    })

    await fs.copyFile(finalLokal, finalDrive)
    await fs.rm(tmpPdf, { force: true })

    const info = execFileSync('pdfinfo', [finalLokal], { encoding: 'utf8' })
    const pagesMatch = info.match(/Pages:\s+(\d+)/)
    console.log(`[PDF OK] ${namaFile} (${ukuran}, ${pagesMatch ? pagesMatch[1] : '?'} halaman)`)
    console.log(`  -> Lokal : ${finalLokal}`)
    console.log(`  -> Drive : ${finalDrive}`)
    return { finalLokal, finalDrive, jumlahHalaman: Number(pagesMatch?.[1] || 0) }
  } finally {
    await browser.close()
  }
}
