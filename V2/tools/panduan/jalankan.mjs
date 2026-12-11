import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { bangunBukuPeneliti } from './buku-1-peneliti.mjs'
import { bangunBukuPendampingOrtu } from './buku-2-pendamping-ortu.mjs'
import { bangunBukuSiswa } from './buku-3-siswa.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const lewatiTangkap = process.argv.includes('--tanpa-tangkap')

async function main() {
  if (!lewatiTangkap) {
    console.log('=== Tahap 1: Mengambil 24 tangkapan layar live beranotasi ===')
    execFileSync('node', [path.join(__dirname, 'tangkap.mjs')], { stdio: 'inherit' })
  } else {
    console.log('=== Tahap 1 dilewati (--tanpa-tangkap): memakai gambar yang sudah ada ===')
  }

  console.log('\n=== Tahap 2: Mencetak 3 Buku Panduan PDF (2-Pass Daftar Isi Otomatis) ===')
  const r1 = await bangunBukuPeneliti()
  const r2 = await bangunBukuPendampingOrtu()
  const r3 = await bangunBukuSiswa()

  console.log('\n=== Selesai ===')
  console.log(`1. Buku Peneliti/Admin (A4)       : ${r1.jumlahHalaman} halaman`)
  console.log(`2. Buku Pendamping/Orang Tua (A4) : ${r2.jumlahHalaman} halaman`)
  console.log(`3. Buku Bergambar Siswa (A5)      : ${r3.jumlahHalaman} halaman`)
}

main().catch((err) => {
  console.error('Gagal menyusun buku panduan:', err)
  process.exit(1)
})
