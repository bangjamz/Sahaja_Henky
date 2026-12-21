# Uji staging SAHAJA 1.5

21 Desember 2026 · Kandidat 1385b22. Pengalihan produksi masih ditunda.

Cadangan terenkripsi berhasil dipulihkan pada PostgreSQL 17 di lingkungan terisolasi. Dua migrasi berhasil dan hitungan agregat yang diperiksa cocok. Nginx lulus pemeriksaan, halaman dan aset utama dapat dimuat, sedangkan permintaan ke API staf dan siswa tanpa autentikasi ditolak.

Verifikasi manual akun lama memerlukan satu bukti izin wali yang sah. Pemeriksaan ini tidak mengisi kesediaan maupun aktivasi siswa. Uji lokal mencakup 63 tes Laravel dan 271 pemeriksaan.

Sebelum rilis, selesaikan peninjauan status peserta, cakupan penugasan kelas, akses database dan volume, aktivasi, login, bukti pemulihan, serta pemeriksaan akhir sesuai panduan operasional. Laporan terperinci disimpan dalam folder kerja terbatas.
