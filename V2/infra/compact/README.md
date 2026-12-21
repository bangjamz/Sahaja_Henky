# SAHAJA dalam dua kontainer

Sejak 22 Desember 2026, produksi dan demo masing-masing memakai satu kontainer. Konfigurasi aktif di direktori compact pada folder sahaja-live di VPS. Dua proyek Compose terpisah bernama sahaja-compact-production dan sahaja-compact-demo. Gunakan berkas production.json atau demo.json sesuai target. Jangan jalankan Compose lama bersamaan dengan susunan ini. Keduanya memakai volume database yang sama dengan versi sebelumnya di lingkungan masing-masing.

## Pemeliharaan

- Periksa status kontainer dan volume sebelum perubahan. Cek /up, akses tanpa login, login, pemisahan peran, analisis dan ekspor setelah rilis. Periksa log Backup selesai dan pasangan berkas .age yang tidak kosong.
- Setiap kontainer menjalankan PostgreSQL 17, Redis, PHP-FPM dan Nginx. Pengendali proses menghentikan semua layanan lokal jika proses utama gagal. PostgreSQL, Redis dan PHP-FPM hanya mendengarkan alamat internal. Jangan menghapus volume. Pergantian image menyebabkan jeda pada lingkungan terkait.
- Laravel menggunakan antrean sinkron. Tidak ada scheduler Laravel. Bila kode mulai membutuhkan pekerjaan terjadwal atau antrean asinkron, periksa kembali arsitektur sebelum rilis.
- Pencadangan database dan unggahan terenkripsi dimulai saat kontainer aktif, lalu diulang setiap 24 jam. Arsip berada di folder archives masing-masing di VPS. Salinan ke Drive dilakukan terpisah. Kunci pemulihan harus disimpan terpisah dari arsip.
- Dockerfile mengandalkan image dasar proyek dan versi PostgreSQL yang cocok dengan volume. Perbarui referensi image PHP dan web saat rilis kode baru. prepare.py merupakan pembuat konfigurasi khusus migrasi, bukan alat untuk dijalankan pada setiap rilis. switch.sh hanya untuk pengalihan awal dari 14 kontainer. Setelah kontainer lama dihapus jangan gunakan skrip tersebut untuk pemulihan.
- VHost bersama, rahasia aplikasi, konfigurasi aktual Docker dan arsip tidak disimpan di Git.

## Latihan analisis

Gunakan akun peneliti demo. Pilih **Data lengkap · 100 siswa**, lalu **Analisis → Jalankan analisis → Unduh Excel**. Program **Latihan SAHAJA** tetap tersedia untuk dua akun siswa yang memulai pengukuran.

Khusus demo, sample.php dan sample-groups.php dijalankan berurutan satu kali. Empat sekolah fiktif berisi 25 siswa per sekolah, dengan dua sekolah per kelompok. Data dibentuk dari jawaban sintetis dengan variasi yang ditentukan di skrip. Hasil tidak mewakili sekolah, siswa, atau efek intervensi sebenarnya. Catatan kontrol hanya untuk analisis, tanpa login, kegiatan, SUS atau L12. Jumlah sekolah simulasi tidak menentukan sampel penelitian. Ringkasan validasi ahli serta observasi fasilitator tidak diisi oleh skrip ini.
