# Generator Panduan Penggunaan Aplikasi SAHAJA (Reproducible)

Direktori ini berisi pipeline otomatis untuk mengambil tangkapan layar langsung dari `https://appsahaja.my.id`, memasang anotasi kotak highlight, panah, dan nomor bulat secara otomatis mengikuti posisi elemen nyata di layar, lalu mencetak 3 buku panduan PDF resmi dengan nomor halaman Daftar Isi, Daftar Gambar, dan Daftar Tabel otomatis (2-pass).

## Cara Menjalankan Ulang Jika Aplikasi SAHAJA Berubah

Dari direktori `V2/`:

```bash
# Jalankan penuh: ambil ulang 24 screenshot live + cetak ulang 3 PDF
node tools/panduan/jalankan.mjs

# Jika hanya mengubah teks panduan tanpa mengambil ulang screenshot
node tools/panduan/jalankan.mjs --tanpa-tangkap
```

## Berkas Keluaran

Seluruh PDF tersimpan di `V2/tools/panduan/hasil/` dan otomatis disalin ke:
`/Users/bangjamz/Downloads/ClaudeOS/Disertasi/Henky/05 App Development/Panduan/`

1. `01-Panduan-Peneliti-dan-Administrator-SAHAJA-A4.pdf` (A4, khusus dr. Henky dan Tim Peneliti)
2. `02-Panduan-Pendamping-Kelas-Guru-BK-dan-Orang-Tua-SAHAJA-A4.pdf` (A4, khusus Fasilitator, Guru BK, dan Orang Tua)
3. `03-Panduan-Cepat-Bergambar-Siswa-SAHAJA-A5.pdf` (A5, buku saku bergambar khusus Siswa SMP)
