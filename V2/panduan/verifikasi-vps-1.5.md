# SAHAJA 1.5 · Pemeriksaan sebelum rilis

21 Desember 2026 • **Tunda produksi sampai akses VPS dan pemulihan cadangan dapat diverifikasi.**

## Hasil pemeriksaan

| Lingkungan | Bukti | Batas pemeriksaan |
| --- | --- | --- |
| Situs aktif | HTTPS 200 pada /up, /siswa/ dan /pendamping/ | Belum memastikan versi, autentikasi, database, cadangan atau kondisi pekerja antrean. |
| VPS | Akun deploy menolak autentikasi SSH | Tidak ada perubahan pada layanan produksi. |
| Build lokal | Jalur /siswa/ dan /pendamping/ berhasil dikompilasi | Docker Compose aktual di VPS belum diuji. |
| Nginx dan PHP-FPM lokal | Nginx 1.31.11 menerima konfigurasi. Beranda siswa, kuesioner, dasbor kedua peran, formulir pakar, aset JS dan CSS serta /up merespons 200. Hanya ruang.html yang diizinkan dimuat dalam bingkai dari asal yang sama. | Pengujian memakai jalur direktori lokal, port loopback dan soket PHP lokal. |
| Laravel | Pint dan PHPStan lulus. 62 tes, 261 pemeriksaan lulus. Ekstensi unggahan gambar mengikuti format isi berkas. | Periksa izin direktori unggahan pada volume yang sudah ada. |
| PostgreSQL sintetis | Dua peran sementara diuji dan transaksi dibatalkan. Akun aplikasi tanpa akses identitas. Akun koreksi nama dapat mengoreksi identitas tanpa akses jawaban. | Ini bukan pemeriksaan izin pada VPS. |
| Pemeriksaan otomatis | Perintah php artisan sahaja:periksa-rilis mendeteksi dengan benar bahwa lingkungan simulasi memakai akun database bersama, berisi data rekaan dan belum menggunakan konfigurasi produksi. | Jangan mengirim basis data atau konfigurasi simulasi ke VPS. |

## Urutan rilis yang tersisa

1. Masuk melalui akun dan konfigurasi SSH yang terverifikasi. Cocokkan versi aktif, tag pemulihan, direktori SAHAJA, nama proyek Compose dan integritas volume. Jangan mengubah layanan tetangga.
2. Periksa cadangan terenkripsi, unggahan dan ketersediaan kunci. Uji pemulihan pada lingkungan terpisah dengan pembatasan akses. Cocokkan agregat sebelum dan sesudah migrasi.
3. Uji citra Docker dari commit bersih pada staging. Jalankan pemeriksaan rilis sebagai pengguna proses PHP. Periksa akses lintas kelas, izin wali, akun yang ditarik, pemulihan draf dan hasil ekspor. Pastikan tidak ada program simulasi dalam data produksi.
4. Jika semua pemeriksaan lulus, rilis tag yang sama pada waktu aman. Periksa kembali kesehatan layanan, jalur, login per peran, antrean dan unggahan. Jika gagal, hentikan penulisan dan kembalikan versi aplikasi sebelumnya tanpa menimpa kiriman peserta.

Lihat [panduan migrasi dan pemulihan](rilis-1.4.md). Keputusan ini memperbarui hasil pengujian Nginx lokal yang sebelumnya tertunda.
