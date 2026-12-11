import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.join(__dirname, 'gambar')
const BASE_URL = process.env.SAHAJA_URL || 'https://appsahaja.my.id'

const DEMO_STAF_EMAIL = process.env.SAHAJA_DEMO_STAF_EMAIL || 'peneliti.demo@appsahaja.my.id'
const DEMO_STAF_PASS = process.env.SAHAJA_DEMO_STAF_PASS || 'SahajaDemo2026!'
const DEMO_SISWA_NAMA = process.env.SAHAJA_DEMO_SISWA_NAMA || 'BintangDemo'
const DEMO_SISWA_PIN = process.env.SAHAJA_DEMO_SISWA_PIN || '1234'
const DEMO_SERTIFIKAT = process.env.SAHAJA_DEMO_SERTIFIKAT || 'SHJ-CERT-2026-9HS4E7'

/**
 * Menyuntikkan lapisan SVG anotasi (kotak highlight, panah, dan angka bulat)
 * berdasarkan posisi nyata elemen DOM pada viewport.
 */
async function pasangAnotasi(page, items = []) {
  await page.evaluate((daftar) => {
    const lama = document.getElementById('sahaja-panduan-overlay')
    if (lama) lama.remove()
    if (!daftar || daftar.length === 0) return

    const vw = window.innerWidth
    const vh = window.innerHeight
    const ns = 'http://www.w3.org/2000/svg'

    const svg = document.createElementNS(ns, 'svg')
    svg.id = 'sahaja-panduan-overlay'
    svg.setAttribute('width', String(vw))
    svg.setAttribute('height', String(vh))
    svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`)
    svg.style.position = 'fixed'
    svg.style.top = '0'
    svg.style.left = '0'
    svg.style.width = `${vw}px`
    svg.style.height = `${vh}px`
    svg.style.pointerEvents = 'none'
    svg.style.zIndex = '999999'

    const defs = document.createElementNS(ns, 'defs')
    const colors = {
      merah: '#DC2626',
      oranye: '#D97706',
      biru: '#1D4ED8',
      hijau: '#059669',
    }

    for (const [nama, hex] of Object.entries(colors)) {
      const marker = document.createElementNS(ns, 'marker')
      marker.setAttribute('id', `panah-${nama}`)
      marker.setAttribute('markerWidth', '9')
      marker.setAttribute('markerHeight', '9')
      marker.setAttribute('refX', '7')
      marker.setAttribute('refY', '3.5')
      marker.setAttribute('orient', 'auto')
      const poly = document.createElementNS(ns, 'polygon')
      poly.setAttribute('points', '0 0, 8 3.5, 0 7')
      poly.setAttribute('fill', hex)
      marker.appendChild(poly)
      defs.appendChild(marker)
    }

    const filter = document.createElementNS(ns, 'filter')
    filter.setAttribute('id', 'bayangan-badge')
    filter.setAttribute('x', '-30%')
    filter.setAttribute('y', '-30%')
    filter.setAttribute('width', '160%')
    filter.setAttribute('height', '160%')
    const feDrop = document.createElementNS(ns, 'feDropShadow')
    feDrop.setAttribute('dx', '0')
    feDrop.setAttribute('dy', '2')
    feDrop.setAttribute('stdDeviation', '2.5')
    feDrop.setAttribute('flood-color', '#000000')
    feDrop.setAttribute('flood-opacity', '0.35')
    filter.appendChild(feDrop)
    defs.appendChild(filter)
    svg.appendChild(defs)

    function cariElemen(spec) {
      if (spec.rect) {
        return {
          left: spec.rect.x,
          top: spec.rect.y,
          width: spec.rect.w,
          height: spec.rect.h,
          right: spec.rect.x + spec.rect.w,
          bottom: spec.rect.y + spec.rect.h,
        }
      }
      const candidates = spec.selector
        ? Array.from(document.querySelectorAll(spec.selector))
        : Array.from(document.querySelectorAll('a, button, h1, h2, h3, nav, form, table, section, article, main > div, [role="tablist"], label, input'))

      const visible = candidates.filter((el) => {
        const r = el.getBoundingClientRect()
        if (r.width < 6 || r.height < 6) return false
        if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return false
        const st = window.getComputedStyle(el)
        if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false
        if (spec.text) {
          const txt = (el.textContent || el.getAttribute('aria-label') || el.getAttribute('placeholder') || '').replace(/\s+/g, ' ').trim().toLowerCase()
          return txt.includes(spec.text.toLowerCase())
        }
        return true
      })

      const idx = spec.index || 0
      const target = visible[idx]
      if (!target) return null
      return target.getBoundingClientRect()
    }

    daftar.forEach((spec, idx) => {
      const r = cariElemen(spec)
      if (!r) return

      const warnaNama = spec.warna || 'merah'
      const hex = colors[warnaNama] || colors.merah
      const pad = spec.pad ?? 4

      const bx = Math.max(3, r.left - pad)
      const by = Math.max(3, r.top - pad)
      const bw = Math.min(vw - bx - 3, r.width + pad * 2)
      const bh = Math.min(vh - by - 3, r.height + pad * 2)

      // Kotak highlight
      const rect = document.createElementNS(ns, 'rect')
      rect.setAttribute('x', String(bx))
      rect.setAttribute('y', String(by))
      rect.setAttribute('width', String(Math.max(10, bw)))
      rect.setAttribute('height', String(Math.max(10, bh)))
      rect.setAttribute('rx', '8')
      rect.setAttribute('fill', hex)
      rect.setAttribute('fill-opacity', '0.07')
      rect.setAttribute('stroke', hex)
      rect.setAttribute('stroke-width', '2.5')
      if (spec.dashed) rect.setAttribute('stroke-dasharray', '6 4')
      svg.appendChild(rect)

      // Posisi badge angka
      const radius = 14
      const jarak = 28
      const pos = spec.pos || 'tr'
      let cx = bx + bw + jarak
      let cy = by - 6
      let ax = bx + bw
      let ay = by + Math.min(18, bh / 2)

      if (pos === 'tl') {
        cx = bx - jarak
        cy = by - 6
        ax = bx
        ay = by + Math.min(18, bh / 2)
      } else if (pos === 'top') {
        cx = bx + bw / 2
        cy = by - jarak
        ax = bx + bw / 2
        ay = by
      } else if (pos === 'bottom') {
        cx = bx + bw / 2
        cy = by + bh + jarak
        ax = bx + bw / 2
        ay = by + bh
      } else if (pos === 'left') {
        cx = bx - jarak
        cy = by + bh / 2
        ax = bx
        ay = by + bh / 2
      } else if (pos === 'right') {
        cx = bx + bw + jarak
        cy = by + bh / 2
        ax = bx + bw
        ay = by + bh / 2
      } else if (pos === 'bl') {
        cx = bx - jarak
        cy = by + bh + 6
        ax = bx
        ay = by + bh - Math.min(18, bh / 2)
      } else if (pos === 'br') {
        cx = bx + bw + jarak
        cy = by + bh + 6
        ax = bx + bw
        ay = by + bh - Math.min(18, bh / 2)
      } else if (pos === 'inside-tr') {
        cx = bx + bw - 16
        cy = by + 16
        ax = cx
        ay = cy
      } else if (pos === 'inside-tl') {
        cx = bx + 16
        cy = by + 16
        ax = cx
        ay = cy
      }

      // Clamp agar tidak keluar viewport
      cx = Math.max(radius + 6, Math.min(vw - radius - 6, cx))
      cy = Math.max(radius + 6, Math.min(vh - radius - 6, cy))

      // Panah dari badge ke tepi kotak (jika cukup jauh)
      const dist = Math.hypot(ax - cx, ay - cy)
      if (dist > radius + 8) {
        const ux = (ax - cx) / dist
        const uy = (ay - cy) / dist
        const sx = cx + ux * (radius + 2)
        const sy = cy + uy * (radius + 2)
        const ex = ax - ux * 3
        const ey = ay - uy * 3

        const lineHalo = document.createElementNS(ns, 'line')
        lineHalo.setAttribute('x1', String(sx))
        lineHalo.setAttribute('y1', String(sy))
        lineHalo.setAttribute('x2', String(ex))
        lineHalo.setAttribute('y2', String(ey))
        lineHalo.setAttribute('stroke', '#FFFFFF')
        lineHalo.setAttribute('stroke-width', '5')
        lineHalo.setAttribute('stroke-linecap', 'round')
        svg.appendChild(lineHalo)

        const line = document.createElementNS(ns, 'line')
        line.setAttribute('x1', String(sx))
        line.setAttribute('y1', String(sy))
        line.setAttribute('x2', String(ex))
        line.setAttribute('y2', String(ey))
        line.setAttribute('stroke', hex)
        line.setAttribute('stroke-width', '2.5')
        line.setAttribute('stroke-linecap', 'round')
        line.setAttribute('marker-end', `url(#panah-${warnaNama})`)
        svg.appendChild(line)
      }

      // Lingkaran badge
      const g = document.createElementNS(ns, 'g')
      g.setAttribute('filter', 'url(#bayangan-badge)')
      const circle = document.createElementNS(ns, 'circle')
      circle.setAttribute('cx', String(cx))
      circle.setAttribute('cy', String(cy))
      circle.setAttribute('r', String(radius))
      circle.setAttribute('fill', hex)
      circle.setAttribute('stroke', '#FFFFFF')
      circle.setAttribute('stroke-width', '2.5')
      g.appendChild(circle)

      const labelText = document.createElementNS(ns, 'text')
      labelText.setAttribute('x', String(cx))
      labelText.setAttribute('y', String(cy + 4.5))
      labelText.setAttribute('text-anchor', 'middle')
      labelText.setAttribute('fill', '#FFFFFF')
      labelText.setAttribute('font-family', '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif')
      labelText.setAttribute('font-size', '13')
      labelText.setAttribute('font-weight', '800')
      labelText.textContent = String(spec.nomor ?? idx + 1)
      g.appendChild(labelText)
      svg.appendChild(g)
    })

    document.body.appendChild(svg)
  }, items)
}

async function hapusAnotasi(page) {
  await page.evaluate(() => {
    const lama = document.getElementById('sahaja-panduan-overlay')
    if (lama) lama.remove()
  })
}

async function simpan(page, namaFile, anotasi = [], opsi = {}) {
  if (opsi.tungguMs) await page.waitForTimeout(opsi.tungguMs)
  if (anotasi.length > 0) {
    await pasangAnotasi(page, anotasi)
    await page.waitForTimeout(120)
  }
  const dest = path.join(OUT_DIR, namaFile)
  await page.screenshot({ path: dest, fullPage: Boolean(opsi.fullPage) })
  if (anotasi.length > 0) await hapusAnotasi(page)
  console.log(`[OK] ${namaFile}`)
}

async function jalankan() {
  await fs.mkdir(OUT_DIR, { recursive: true })
  const browser = await chromium.launch({ headless: true })

  try {
    // =========================================================
    // BAGIAN 1: TAMPILAN MOBILE (390x844, 2x) - PUBLIK & SISWA
    // =========================================================
    const ctxMobile = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      locale: 'id-ID',
    })
    const mPage = await ctxMobile.newPage()

    // 01. Landing Page Mobile
    await mPage.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' })
    await simpan(mPage, '01-landing-mobile.png', [
      { selector: 'a', text: 'Aktivasi atau Masuk Siswa', pos: 'right', warna: 'merah', nomor: 1 },
      { selector: 'a', text: 'Izin Orang Tua', pos: 'right', warna: 'oranye', nomor: 2 },
    ], { tungguMs: 500 })

    // 02. Form Izin Orang Tua Mobile
    await mPage.goto(`${BASE_URL}/izin-orangtua`, { waitUntil: 'networkidle' })
    await simpan(mPage, '02-izin-orangtua-mobile.png', [
      { selector: 'input', index: 0, pos: 'tr', warna: 'merah', nomor: 1 },
      { selector: 'input[type="email"], input[name*="email"], input', index: 2, pos: 'tr', warna: 'oranye', nomor: 2 },
      { selector: 'form', index: 0, pos: 'inside-tr', warna: 'biru', nomor: 3, dashed: true },
    ], { tungguMs: 500 })

    // 03. Halaman Daftar / Aktivasi EULA Siswa
    await mPage.goto(`${BASE_URL}/siswa/aktivasi`, { waitUntil: 'networkidle' })
    await simpan(mPage, '03-siswa-daftar-eula-mobile.png', [
      { selector: 'button', text: 'Daftar', pos: 'bottom', warna: 'merah', nomor: 1 },
      { selector: 'button', text: 'Masuk', pos: 'bottom', warna: 'oranye', nomor: 2 },
      { selector: 'input', index: 0, pos: 'tr', warna: 'biru', nomor: 3 },
    ], { tungguMs: 600 })

    // Login siswa demo (BintangDemo / 1234) via API live agar deterministik
    const loginSiswaOk = await mPage.evaluate(async ({ nama, pin }) => {
      const res = await fetch('/api/siswa/masuk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ pseudonym: nama, pin }),
      })
      const data = await res.json()
      if (!res.ok || !data.token) return false
      localStorage.setItem('sahaja.siswa.token', data.token)
      localStorage.setItem('sahaja.siswa.nama', nama)
      if (data.siswa?.avatar) localStorage.setItem('sahaja.siswa.avatar', data.siswa.avatar)
      return true
    }, { nama: DEMO_SISWA_NAMA, pin: DEMO_SISWA_PIN })
    console.log('[INFO] Login siswa demo:', loginSiswaOk ? 'BERHASIL' : 'FALLBACK')

    // 04. Beranda Siswa (Mode Terang)
    await mPage.goto(`${BASE_URL}/siswa/`, { waitUntil: 'networkidle' })
    await mPage.evaluate(() => {
      document.documentElement.setAttribute('data-tema', 'terang')
      localStorage.setItem('sahaja:tema', 'terang')
    })
    await mPage.waitForTimeout(400)
    await simpan(mPage, '04-siswa-beranda-terang-mobile.png', [
      { selector: 'header button, header a', index: 0, pos: 'bottom', warna: 'oranye', nomor: 1 },
      { selector: '.sahaja-hero-sesi, main section, main article', index: 1, pos: 'inside-tr', warna: 'merah', nomor: 2 },
      { selector: 'nav', index: 0, pos: 'top', warna: 'biru', nomor: 3 },
    ], { tungguMs: 400 })

    // 05. Beranda Siswa (Mode Gelap)
    await mPage.evaluate(() => {
      document.documentElement.setAttribute('data-tema', 'gelap')
      localStorage.setItem('sahaja:tema', 'gelap')
    })
    await mPage.waitForTimeout(400)
    await simpan(mPage, '05-siswa-beranda-gelap-mobile.png', [
      { selector: 'header button', index: 0, pos: 'bottom', warna: 'oranye', nomor: 1 },
      { selector: 'nav', index: 0, pos: 'top', warna: 'biru', nomor: 2 },
    ], { tungguMs: 300 })

    // Kembali ke mode terang untuk tangkapan siswa berikutnya
    await mPage.evaluate(() => {
      document.documentElement.setAttribute('data-tema', 'terang')
      localStorage.setItem('sahaja:tema', 'terang')
    })

    // 06. Peta Belajar 8 Sesi
    await mPage.goto(`${BASE_URL}/siswa/belajar`, { waitUntil: 'networkidle' })
    await simpan(mPage, '06-siswa-belajar-peta-mobile.png', [
      { selector: 'h1', index: 0, pos: 'right', warna: 'biru', nomor: 1 },
      { selector: 'a[href*="/belajar/sesi/"], main article, main section a', index: 0, pos: 'inside-tr', warna: 'merah', nomor: 2 },
      { selector: 'a[href*="/belajar/sesi/"]', index: 2, pos: 'inside-tr', warna: 'oranye', nomor: 3 },
    ], { tungguMs: 500 })

    // 07. Detail Sesi 3
    await mPage.goto(`${BASE_URL}/siswa/belajar/sesi/3`, { waitUntil: 'networkidle' })
    await simpan(mPage, '07-siswa-detail-sesi-mobile.png', [
      { selector: 'h1', index: 0, pos: 'bottom', warna: 'biru', nomor: 1 },
      { selector: 'main button, main article', index: 1, pos: 'inside-tr', warna: 'merah', nomor: 2 },
      { selector: 'button', text: 'Lanjut', pos: 'top', warna: 'oranye', nomor: 3 },
    ], { tungguMs: 700 })

    // 08. Forum Kelas Termoderasi
    await mPage.goto(`${BASE_URL}/siswa/forum`, { waitUntil: 'networkidle' })
    await simpan(mPage, '08-siswa-forum-mobile.png', [
      { selector: 'textarea', index: 0, pos: 'inside-tr', warna: 'merah', nomor: 1 },
      { selector: 'button', text: 'Kirim', pos: 'top', warna: 'oranye', nomor: 2 },
      { selector: 'main article, main section', index: 2, pos: 'inside-tr', warna: 'biru', nomor: 3 },
    ], { tungguMs: 500 })

    // 09. Bantuan dan Kanal Aman
    await mPage.goto(`${BASE_URL}/siswa/bantuan`, { waitUntil: 'networkidle' })
    await simpan(mPage, '09-siswa-bantuan-mobile.png', [
      { selector: 'h1', index: 0, pos: 'right', warna: 'biru', nomor: 1 },
      { selector: 'main button, main a', index: 0, pos: 'bottom', warna: 'merah', nomor: 2 },
    ], { tungguMs: 500 })

    // 10. Akun dan Pilihan Avatar
    await mPage.goto(`${BASE_URL}/siswa/aku`, { waitUntil: 'networkidle' })
    await simpan(mPage, '10-siswa-akun-avatar-mobile.png', [
      { selector: 'a, button', text: 'Kuesioner', pos: 'right', warna: 'biru', nomor: 1 },
      { selector: 'img[src*="avatar"], img[src*="maskot"]', index: 1, pos: 'top', warna: 'merah', nomor: 2 },
      { selector: 'button, a', text: 'galeri', pos: 'top', warna: 'oranye', nomor: 3 },
    ], { tungguMs: 600 })

    // 11. Kuesioner Penelitian
    await mPage.goto(`${BASE_URL}/siswa/kuesioner`, { waitUntil: 'networkidle' })
    await simpan(mPage, '11-siswa-kuesioner-mobile.png', [
      { selector: 'h1', index: 0, pos: 'bottom', warna: 'biru', nomor: 1 },
      { selector: 'main button', index: 0, pos: 'bottom', warna: 'merah', nomor: 2 },
    ], { tungguMs: 600 })

    // 12. Sertifikat Digital Resmi (tampilan mobile)
    await mPage.goto(`${BASE_URL}/sertifikat/${DEMO_SERTIFIKAT}`, { waitUntil: 'networkidle' })
    await simpan(mPage, '12-sertifikat-mobile.png', [
      { selector: 'button', text: 'Unduh', pos: 'bottom', warna: 'merah', nomor: 1 },
      { selector: '.sertifikat-kertas, #sertifikat-kertas, main', index: 0, pos: 'inside-tr', warna: 'oranye', nomor: 2 },
    ], { tungguMs: 700 })

    await ctxMobile.close()

    // =========================================================
    // BAGIAN 2: TAMPILAN WEB DESKTOP (1440x900, 2x) - SAHAJA PANEL
    // =========================================================
    const ctxWeb = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
      locale: 'id-ID',
    })
    const wPage = await ctxWeb.newPage()

    // 13. Login SAHAJA Panel
    await wPage.goto(`${BASE_URL}/pendamping/akun`, { waitUntil: 'networkidle' })
    await simpan(wPage, '13-panel-login-web.png', [
      { selector: 'input[type="email"]', index: 0, pos: 'right', warna: 'merah', nomor: 1 },
      { selector: 'input[type="password"]', index: 0, pos: 'right', warna: 'oranye', nomor: 2 },
      { selector: 'button[type="submit"]', index: 0, pos: 'right', warna: 'biru', nomor: 3 },
    ], { tungguMs: 600 })

    // Proses login akun demo staf via form jika tersedia
    const emailInput = wPage.locator('input[type="email"]').first()
    const passInput = wPage.locator('input[type="password"]').first()
    if (await emailInput.isVisible() && await passInput.isVisible()) {
      await emailInput.fill(DEMO_STAF_EMAIL)
      await passInput.fill(DEMO_STAF_PASS)
      const btnMasukStaf = wPage.locator('button[type="submit"], button:has-text("Masuk")').first()
      await btnMasukStaf.click()
      await wPage.waitForTimeout(2000)
    }

    // Pastikan mode terang aktif
    await wPage.evaluate(() => {
      document.documentElement.setAttribute('data-tema', 'terang')
      localStorage.setItem('sahaja:tema', 'terang')
    })

    // 14. Beranda SAHAJA Panel
    await wPage.goto(`${BASE_URL}/pendamping/`, { waitUntil: 'networkidle' })
    await simpan(wPage, '14-panel-beranda-web.png', [
      { selector: 'aside, nav', index: 0, pos: 'inside-tr', warna: 'biru', nomor: 1, dashed: true },
      { selector: 'header button, header a', index: 1, pos: 'bottom', warna: 'oranye', nomor: 2 },
      { selector: 'main a, main button', text: 'Kendali', pos: 'bottom', warna: 'merah', nomor: 3 },
    ], { tungguMs: 600 })

    // 15. Sesi dan Panduan Mode Kelas
    await wPage.goto(`${BASE_URL}/pendamping/sesi`, { waitUntil: 'networkidle' })
    await simpan(wPage, '15-panel-sesi-kelas-web.png', [
      { selector: 'button', text: 'Proyektor', pos: 'right', warna: 'merah', nomor: 1 },
      { selector: 'main button', index: 2, pos: 'right', warna: 'oranye', nomor: 2 },
      { selector: 'table', index: 0, pos: 'top', warna: 'biru', nomor: 3 },
    ], { tungguMs: 600 })

    // 16. Layar Proyektor 16:9
    const btnProyektor = wPage.locator('button', { hasText: /Proyektor/i }).first()
    if (await btnProyektor.isVisible()) {
      await btnProyektor.click()
      await wPage.waitForTimeout(500)
      await simpan(wPage, '16-panel-proyektor-web.png', [
        { selector: 'button', text: 'Tutup', pos: 'left', warna: 'merah', nomor: 1 },
        { selector: 'button', text: 'Berikutnya', pos: 'top', warna: 'oranye', nomor: 2 },
      ], { tungguMs: 300 })
      const btnTutup = wPage.locator('button', { hasText: /Tutup/i }).first()
      if (await btnTutup.isVisible()) await btnTutup.click()
    }

    // 17. Moderasi Forum
    await wPage.goto(`${BASE_URL}/pendamping/moderasi`, { waitUntil: 'networkidle' })
    await simpan(wPage, '17-panel-moderasi-web.png', [
      { selector: 'h1', index: 0, pos: 'right', warna: 'biru', nomor: 1 },
      { selector: 'button', text: 'Setujui', pos: 'top', warna: 'merah', nomor: 2 },
    ], { tungguMs: 600 })

    // 18. Eskalasi Guru BK (L15)
    await wPage.goto(`${BASE_URL}/pendamping/eskalasi`, { waitUntil: 'networkidle' })
    await simpan(wPage, '18-panel-eskalasi-web.png', [
      { selector: 'h1', index: 0, pos: 'right', warna: 'biru', nomor: 1 },
      { selector: 'main article, main section, main table', index: 0, pos: 'inside-tr', warna: 'merah', nomor: 2 },
    ], { tungguMs: 600 })

    // 19. Dasbor Peneliti
    await wPage.goto(`${BASE_URL}/pendamping/dasbor`, { waitUntil: 'networkidle' })
    await simpan(wPage, '19-panel-dasbor-peneliti-web.png', [
      { selector: 'main h1', index: 0, pos: 'right', warna: 'biru', nomor: 1 },
      { selector: 'table', index: 0, pos: 'top', warna: 'merah', nomor: 2 },
    ], { tungguMs: 600 })

    // 20. Analisis Statistik
    await wPage.goto(`${BASE_URL}/pendamping/statistik`, { waitUntil: 'networkidle' })
    await simpan(wPage, '20-panel-statistik-web.png', [
      { selector: 'h1', index: 0, pos: 'right', warna: 'biru', nomor: 1 },
      { selector: 'button', text: 'Jalankan', pos: 'right', warna: 'merah', nomor: 2 },
      { selector: 'table', index: 0, pos: 'top', warna: 'oranye', nomor: 3 },
    ], { tungguMs: 700 })

    // 21. Ekspor Excel 7-Sheet dan CSV
    await wPage.goto(`${BASE_URL}/pendamping/ekspor`, { waitUntil: 'networkidle' })
    await simpan(wPage, '21-panel-ekspor-web.png', [
      { selector: 'h1', index: 0, pos: 'right', warna: 'biru', nomor: 1 },
      { selector: 'button, a', text: 'Excel', pos: 'right', warna: 'merah', nomor: 2 },
    ], { tungguMs: 600 })

    // 22. Kelola Siswa, Impor Massal, dan Cetak Bukti L02
    await wPage.goto(`${BASE_URL}/pendamping/kelola/siswa`, { waitUntil: 'networkidle' })
    await simpan(wPage, '22-panel-kelola-siswa-web.png', [
      { selector: 'textarea, input', index: 0, pos: 'right', warna: 'merah', nomor: 1 },
      { selector: 'button', text: 'Impor', pos: 'right', warna: 'oranye', nomor: 2 },
      { selector: 'table', index: 0, pos: 'top', warna: 'biru', nomor: 3 },
    ], { tungguMs: 700 })

    // 23. Editor Konten WYSIWYG dan Pratinjau HP
    await wPage.goto(`${BASE_URL}/pendamping/kelola/konten`, { waitUntil: 'networkidle' })
    await simpan(wPage, '23-panel-kelola-konten-web.png', [
      { selector: 'button', text: 'Sesi 3', pos: 'bottom', warna: 'biru', nomor: 1 },
      { selector: '[contenteditable="true"], textarea', index: 0, pos: 'inside-tr', warna: 'merah', nomor: 2 },
      { selector: 'button', text: 'Simpan Perubahan', pos: 'right', warna: 'oranye', nomor: 3 },
      { rect: { x: 990, y: 292, w: 382, h: 585 }, pos: 'inside-tr', warna: 'hijau', nomor: 4, dashed: true },
    ], { tungguMs: 800 })

    // 24. Kelola Pengguna dan Peran
    await wPage.goto(`${BASE_URL}/pendamping/kelola/pengguna`, { waitUntil: 'networkidle' })
    await simpan(wPage, '24-panel-kelola-pengguna-web.png', [
      { selector: 'input[type="email"], input', index: 0, pos: 'right', warna: 'merah', nomor: 1 },
      { selector: 'button', text: 'Tambah', pos: 'right', warna: 'oranye', nomor: 2 },
      { selector: 'table', index: 0, pos: 'top', warna: 'biru', nomor: 3 },
    ], { tungguMs: 700 })

    await ctxWeb.close()
    console.log('Selesai mengambil 24 screenshot beranotasi.')
  } finally {
    await browser.close()
  }
}

jalankan().catch((err) => {
  console.error('Gagal mengambil screenshot:', err)
  process.exit(1)
})
