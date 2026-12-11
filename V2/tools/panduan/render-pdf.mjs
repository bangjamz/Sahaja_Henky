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
 * Menghasilkan HTML halaman sampul buku profesional bergaya editorial (Swiss Grid):
 * - Bersih, kalem, banyak ruang napas (whitespace), tanpa ornamen kartu UI yang ramai
 * - Logo SAHAJA (Opsi C) di kiri atas dan logo resmi UNNES, Kemdikbud, Kemenkes di kanan atas
 * - Pita punggung vertikal + komposisi geometris halus dengan warna aksen berbeda tiap seri buku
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
  const nomorSeri = tema === 'peneliti' ? '01' : tema === 'pendamping' ? '02' : '03'
  const metaHtml = metaBaris
    .map((m) => `<div class="cover-meta-row"><span class="cover-meta-k">${m.k}</span><span class="cover-meta-v">${m.v}</span></div>`)
    .join('')
  const kakiHtml = kakiBaris.join('<br/>')

  return `
  <section class="cover tema-${tema}">
    <div class="cover-spine"></div>

    <!-- Dekorasi geometris editorial halus (tanpa kartu tempelan) -->
    <svg class="cover-geo" viewBox="0 0 420 420" fill="none" aria-hidden="true">
      <circle cx="330" cy="95" r="150" fill="var(--c-geo-1)" />
      <circle cx="360" cy="245" r="88" stroke="var(--c-geo-2)" stroke-width="1.5" />
      <rect x="245" y="175" width="130" height="130" rx="22" stroke="var(--c-geo-2)" stroke-width="1.5" />
      <circle cx="245" cy="175" r="7" fill="var(--c-accent)" />
    </svg>

    <div class="cover-inner">
      <!-- Baris Logo Atas: SAHAJA (Kiri) dan Institusi (Kanan) -->
      <div class="cover-top">
        <div class="cover-brand">
          <img class="cover-logo-img" src="${aset.logoSahaja}" alt="Logo SAHAJA" />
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

      <!-- Blok Judul Editorial Utama -->
      <div class="cover-main">
        <div class="cover-seri-row">
          <span class="cover-seri-num">${nomorSeri}</span>
          <span class="cover-pill">${labelBuku}</span>
        </div>
        <h1 class="cover-title">${judul}</h1>
        <p class="cover-subtitle">${subjudul}</p>
      </div>

      <!-- Blok Metadata dan Kaki Buku -->
      <div class="cover-bottom">
        <div class="cover-meta-box">${metaHtml}</div>
        <div class="cover-footer">${kakiHtml}</div>
      </div>
    </div>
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

    /* Halaman Sampul Buku Profesional Editorial (Swiss Grid) - Kalem dan Berkelas */
    .cover {
      width: 100%;
      height: ${isA5 ? '210mm' : '297mm'};
      position: relative;
      background: #FAF9F6;
      color: #0F172A;
      page-break-after: always;
      overflow: hidden;
    }
    .cover.tema-peneliti {
      --c-primary: #1E3A8A;
      --c-dark: #172554;
      --c-soft: #E0E7FF;
      --c-accent: #2563EB;
      --c-geo-1: rgba(30, 58, 138, 0.06);
      --c-geo-2: rgba(30, 58, 138, 0.16);
      background: #FAF9F6;
    }
    .cover.tema-pendamping {
      --c-primary: #0F766E;
      --c-dark: #134E4A;
      --c-soft: #CCFBF1;
      --c-accent: #0D9488;
      --c-geo-1: rgba(15, 118, 110, 0.065);
      --c-geo-2: rgba(15, 118, 110, 0.17);
      background: #F8FAF9;
    }
    .cover.tema-siswa {
      --c-primary: #1D4ED8;
      --c-dark: #1E3A8A;
      --c-soft: #FEF3C7;
      --c-accent: #D97706;
      --c-geo-1: rgba(245, 158, 11, 0.10);
      --c-geo-2: rgba(29, 78, 216, 0.18);
      background: #FBFBF8;
    }
    .cover-spine {
      position: absolute;
      top: 0;
      left: 0;
      bottom: 0;
      width: ${isA5 ? '8mm' : '11mm'};
      background: linear-gradient(180deg, var(--c-dark) 0%, var(--c-primary) 72%, var(--c-accent) 100%);
      z-index: 2;
    }
    .cover-geo {
      position: absolute;
      right: ${isA5 ? '-10mm' : '-6mm'};
      top: ${isA5 ? '26mm' : '44mm'};
      width: ${isA5 ? '92mm' : '135mm'};
      height: ${isA5 ? '92mm' : '135mm'};
      z-index: 1;
      pointer-events: none;
    }
    .cover-inner {
      position: relative;
      z-index: 3;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: ${isA5 ? '15mm 14mm 16mm 18mm' : '22mm 22mm 22mm 28mm'};
    }
    .cover-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .cover-brand {
      display: flex;
      align-items: center;
      gap: ${isA5 ? '8px' : '12px'};
    }
    .cover-logo-img {
      width: ${isA5 ? '34px' : '46px'};
      height: ${isA5 ? '34px' : '46px'};
      border-radius: 10px;
      object-fit: contain;
      display: block;
    }
    .cover-brand-name {
      font-weight: 800;
      font-size: ${isA5 ? '11.5pt' : '14.5pt'};
      letter-spacing: 0.08em;
      color: var(--c-dark);
    }
    .cover-brand-sub {
      font-size: ${isA5 ? '7.2pt' : '8.8pt'};
      color: #64748B;
      font-weight: 500;
    }
    .cover-inst-logos {
      display: flex;
      align-items: center;
      gap: ${isA5 ? '8px' : '12px'};
    }
    .cover-inst-logos img {
      height: ${isA5 ? '22px' : '32px'};
      width: auto;
      object-fit: contain;
      display: block;
    }
    .cover-main {
      margin: auto 0;
      padding-top: ${isA5 ? '4mm' : '10mm'};
      max-width: ${isA5 ? '95%' : '88%'};
    }
    .cover-seri-row {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: ${isA5 ? '10px' : '16px'};
    }
    .cover-seri-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: ${isA5 ? '26px' : '34px'};
      height: ${isA5 ? '26px' : '34px'};
      border-radius: 8px;
      background: var(--c-primary);
      color: #FFFFFF;
      font-size: ${isA5 ? '9.5pt' : '11.5pt'};
      font-weight: 800;
      letter-spacing: 0.03em;
    }
    .cover-pill {
      font-size: ${isA5 ? '7.5pt' : '9pt'};
      font-weight: 700;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: var(--c-primary);
    }
    .cover-title {
      font-size: ${isA5 ? '21pt' : '31pt'};
      line-height: 1.14;
      font-weight: 800;
      letter-spacing: -0.025em;
      margin: 0 0 ${isA5 ? '10px' : '16px'} 0;
      color: #0F172A;
    }
    .cover-subtitle {
      font-size: ${isA5 ? '9.2pt' : '11.5pt'};
      line-height: 1.6;
      color: #475569;
      margin: 0;
      text-align: left;
      max-width: 94%;
    }
    .cover-bottom {
      display: flex;
      flex-direction: column;
      gap: ${isA5 ? '10px' : '14px'};
    }
    .cover-meta-box {
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-left: 3.5px solid var(--c-accent);
      border-radius: 0 8px 8px 0;
      padding: ${isA5 ? '9px 12px' : '13px 16px'};
      font-size: ${isA5 ? '8pt' : '9.4pt'};
      line-height: 1.6;
      color: #1E293B;
    }
    .cover-meta-row {
      display: flex;
      gap: 8px;
      margin-bottom: 2px;
    }
    .cover-meta-row:last-child { margin-bottom: 0; }
    .cover-meta-k {
      font-weight: 700;
      color: var(--c-dark);
      min-width: ${isA5 ? '76px' : '116px'};
    }
    .cover-meta-v {
      color: #334155;
    }
    .cover-footer {
      font-size: ${isA5 ? '7.4pt' : '8.8pt'};
      color: #64748B;
      line-height: 1.5;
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
