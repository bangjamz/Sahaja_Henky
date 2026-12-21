# SAHAJA 1.4 · Panduan uji dan keputusan rilis

21 Desember 2026 · Cabang `fitur/m1-04-pengukuran-sahaja`

**Keputusan sementara — tunda migrasi produksi.** Pengujian lokal menggunakan data rekaan. Pemeriksaan HTTPS pada /up berhasil. Akses SSH akun deploy ditolak sehingga versi aplikasi, data, cakupan akses dan cadangan pada VPS belum dapat dipastikan. Jangan menyalin database latihan ke produksi.

## Panduan bagi dr. Henky

| Tujuan | Langkah dan hasil yang diharapkan |
| --- | --- |
| Memeriksa draf | Buka kegiatan sebagai siswa. Jawab satu soal, lalu matikan koneksi. Pindah soal, pilih jawaban dan tekan Tandai. Tunggu keterangan tersimpan di perangkat. Tutup halaman, aktifkan internet dan masuk kembali dengan akun yang sama. Periksa pilihan, tanda dan nomor terakhir. |
| Melanjutkan di perangkat lain | Tunggu konfirmasi draf tersimpan di server. Masuk dengan akun dan tahap yang sama. Jika ada dua versi, pilih versi yang ingin dilanjutkan. Jangan bekerja serentak dari dua tab. |
| Menyelesaikan pengukuran | Buka Peta soal, tinjau lalu kirim jawaban. Tunggu bukti penerimaan. Hanya kiriman akhir yang dihitung. Sebelum menutup tahap, konfirmasikan semua siswa yang ingin menyelesaikan isian telah mengirimnya. Pergantian tahap menghapus draf server pada kelas itu. |
| Memperbaiki data | Cari kode di Peserta, klik kodenya. Akun dengan hak identitas kelas dapat mengoreksi nama setelah mencocokkan bukti wali. Nama koreksi terenkripsi di skema terpisah. Bukti izin asli, kode dan jawaban penelitian tetap. Atur ulang PIN mencabut sesi lama dan menghasilkan kode aktivasi pribadi tujuh hari. |
| Menyunting pembelajaran | Pilih Materi, sesi dan Sunting materi dan soal. Periksa pratinjau, pilihan, kunci dan pembahasan. Simpan dan terbitkan berlaku bagi semua kelas. Bekukan materi sebelum intervensi. Soal penelitian tetap mengikuti instrumen yang disetujui. |
| Mengamati kelas | L10 mencatat durasi, kesulitan dan masalah teknis uji keterbacaan. L13 berisi 12 indikator pelaksanaan oleh pengamat. L14 mencatat kehadiran dan kegiatan oleh fasilitator. Catatan terkunci setelah disimpan. |
| Mengatur akses | Administrasi menghubungkan pengelolaan peserta, undangan pakar dan menu akun sesuai hak pengguna. Pengaturan menyimpan pilihan menu ringkas di komputer ini. Pengelolaan akun riil tidak diaktifkan dalam simulasi. |
| Mengolah hasil | Pilih program, lalu Analisis dan Jalankan analisis. Gunakan Hitung ulang setelah ada kiriman baru. Unduh SVG untuk diagram vektor atau Excel untuk memeriksa data berkode. |

Kuis latihan menyimpan posisi dan pilihan pada perangkat yang sama. Hasil sesi dikirim ketika latihan selesai. Jika pengiriman gagal, pulihkan jaringan lalu pilih Coba lagi. Draf kuesioner dan latihan memerlukan sambungan internet untuk membuka kembali kegiatan dan memeriksa izin. Penghapusan data browser atau penutupan sebelum konfirmasi dapat menghilangkan perubahan yang belum tersinkron. Gunakan perangkat pribadi atau profil browser berbeda untuk tiap siswa.

## Catatan untuk pengembang

| Pemeriksaan | Hasil lokal |
| --- | --- |
| Cabang utama | Skema awal dari 12 migrasi main 2ed384e. Migrasi ruang kelas dan draf berhasil. Eksekusi kedua tidak menjalankan migrasi lagi. |
| Pemulihan PostgreSQL 15 | Salinan simulasi sebelum migrasi memuat 304 peserta, 478 kiriman dan 13 migrasi. Jumlah ketiganya cocok setelah pemulihan. Tabel identitas kosong. Enkripsi nama diuji terpisah dengan data sintetis. Angka ini mencakup semua program simulasi. |
| Data dan akses | Draf terenkripsi, terpisah dari kiriman final, dibatasi akun, tahap, izin dan versi. Revisi lama ditolak. Kiriman final dan penarikan menghapus draf server. Koreksi nama memakai hak researcher_pii dan dicatat tanpa isi nama di audit. |
| Otomatis | pnpm cek dan pnpm build lulus di salinan bersih. 61 tes Laravel, 255 pemeriksaan, 22 tes browser Chromium. Pengujian antarmuka utama pada lebar 360, 768, 1024 dan 1440 piksel. |
| Simulasi tambahan | Pemulihan pertanyaan kedua di layar 390 piksel, sinkronisasi lintas sesi browser, penerbitan materi, kuis, L13, L14, pengukuran akhir, SUS, respons dan ekspor Excel berhasil. Membuka dan memuat ulang Analisis tidak memanggil API statistik. |
| Nginx | Aturan khusus /siswa/ruang.html mengizinkan penyematan dari origin yang sama. Halaman lain tetap menolak penyematan. Docker dan Nginx tidak tersedia di mesin uji sehingga konfigurasi harus diuji di staging. |

### Urutan sebelum produksi

1. Cocokkan commit aktif, status migrasi, role dan penugasan per kelas di VPS. Gunakan build bersih dari Git. Jalankan `php artisan sahaja:periksa-rilis` di backend untuk ringkasan agregat. Kode keluar 1 menandai temuan yang perlu diperiksa. Pada simulasi, pemeriksaan mendeteksi program rekaan, akun database bersama dan lingkungan lokal.
2. Cadangkan skema public dan rahasia, unggahan, konfigurasi serta kunci enkripsi secara terpisah dan aman. Pulihkan ke lingkungan terbatas, pastikan izin efektif kedua akun database berbeda, uji dekripsi tanpa menyalin identitas ke log. Uji pemulihan ini belum dilakukan pada cadangan VPS.
3. Jalankan migrasi pada staging. Periksa izin lama secara manual. Kolom verified_at dan research_stage baru tidak boleh diisi massal berdasarkan dugaan. Cocokkan jumlah kiriman, versi instrumen, data SUS, akun yang ditarik dan materi yang menimpa bawaan.
4. Uji konfigurasi Nginx, akses /siswa/kuesioner, /pendamping/peneliti dan /pendamping/fasilitator melalui HTTPS, konflik dua perangkat, aktivasi ulang PIN, ponsel sekolah, akun lintas kelas, tautan pakar, bantuan BK serta ekspor. Cek hasil dengan perhitungan independen sebelum memakai data nyata.
5. Jadwalkan rilis setelah pemeriksaan selesai. Jika gagal, hentikan penulisan, kembalikan aplikasi ke tag sebelumnya dan pertahankan kolom tambahan. Jika data rusak, pulihkan cadangan ke basis data terpisah, cocokkan transaksi terkini sebelum beralih dan pastikan tidak ada kiriman siswa yang tertimpa.
