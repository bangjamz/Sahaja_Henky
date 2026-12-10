# MoSCoW, Identitas Desain Khas SAHAJA, dan Penyelarasan Disertasi

Versi 1.0, 7 Desember 2026. Dokumen ini mengunci batas cakupan pembangunan SAHAJA menggunakan metode MoSCoW berdasarkan basis minimum disertasi dr. Henky Yoga Prasetya, menetapkan ciri khas desain visual SAHAJA untuk siswa SMP Gen Z agar benar-benar berbeda dari aplikasi penelitian lain, serta merinci penguatan Dasbor Peneliti S2 (ekspor Excel multi-sheet, analisis statistik terintegrasi, dan portal validasi ahli).

Dokumen ini tidak mengubah status keputusan terbuka di `12 Catatan Keputusan.md`. Seluruh keputusan desain penelitian tetap menjadi wewenang Pak Indra, dr. Henky, dan promotor.

## 1. Prinsip Pengunci

1. **Basis minimum adalah disertasi.** Seluruh unsur model 4 fase, 8 sesi mingguan 90 menit (siklus 6 langkah L17), aktivitas CBT, forum pra-moderasi Sesi 6, instrumen STD-KQ 27 butir dan sikap 10 butir Likert 5, kelompok kontrol waitlist, serta protokol keamanan anak L15 wajib hadir utuh.
2. **Add-on hanya untuk memperkuat disertasi.** Fitur tambahan difokuskan pada pemudahan validasi ahli (L07 sampai L09), uji coba (L10 sampai L12), keterlaksanaan (L13 dan L14), ekspor Excel siap olah, dan analisis statistik otomatis untuk Bab IV dan Bab V.
3. **Siswa SMP tidak boleh merasa sedang diteliti.** Di balik layar, seluruh instrumen dan event log mengikuti standar riset ketat. Di antarmuka harian siswa, bahasa, ilustrasi, dan interaksi dibuat segar, hangat, dan ramah Gen Z tanpa jargon riset.
4. **Identitas visual SAHAJA berdiri sendiri.** Palet, gaya kartu, maskot, tipografi, dan tata letak S1 maupun S2 dirancang khusus untuk remaja SMP dan lingkungan sekolah pesisir utara Jawa Tengah, berbeda total dari desain aplikasi kesehatan dewasa lainnya.

## 2. Matriks Prioritas MoSCoW

### 2.1 Must Have (Wajib demi Disertasi dr. Henky)

| Kode | Fitur | Pemetaan ke Disertasi |
|---|---|---|
| M1 | Aktivasi kode 6 karakter, assent 4 kartu, nama samaran, avatar stiker, login ulang mudah (nama samaran dan PIN 4 digit, reset satu klik oleh guru, mode ganti akun untuk komputer lab bersama) | Fase I, UU PDP, dan kesiapan D11 |
| M2 | Modul Instrumen Penelitian: Bagian A (karakteristik), B (STD-KQ 27 butir), C (sikap 10 butir Likert 5), serta saklar Bagian D (faktor risiko K1). Satu butir per layar, verbatim L05, tanpa tombol kembali, tanpa skor ke siswa, terkunci sekali kirim, offline-safe, dan Mode Kontrol (waitlist pasca-posttest) | Variabel M dan Y, H1 sampai H3, validitas pengukuran |
| M3 | Jalur 8 Sesi (4 Fase, siklus 6 langkah L17: Buka, Pahami, Latih, Bahas, Cek dan Renung, Bawa Pulang) bergaya interaktif Gen Z, kuis tanpa warna merah, dan refleksi | Intervensi X (8 sesi, 90 menit) |
| M4 | Aktivitas CBT inti (Catat Pikiranmu, Keputusanku, Berani Bilang Tidak, Rencana Aksi Sehat, Atur Napas, Komitmenku), Cek Perasaan ringan, tombol "Aku ingin bicara dengan guru", dan halaman Butuh Bantuan? | Komponen CBT, faktor pelindung, protokol L15 |
| M5 | Forum Kelas pra-moderasi (dipakai penuh Sesi 6) dengan filter kata kasar dan data pribadi, antrean moderasi dua panel, serta eskalasi 3 tingkat L15 di S2 | Fase III dan perlindungan anak |
| M6 | Mode Kelas (panduan 90 menit, kode gabung dan QR, kendali langkah, kehadiran aplikasi dan manual) beserta pencatatan otomatis log keterlaksanaan (menit belajar, login, sesi tuntas, kuis, forum) | Indikator dosis variabel X (Tabel 4.22 sampai 4.24) |
| M7 | Kuesioner Evaluasi dan Validasi terintegrasi: Portal Validasi Ahli via token (L07 Materi, L08 Media, L09 CVI), Keterbacaan (L10), SUS (L11), Angket Respon (L12), Observasi (L13), dan Logbook (L14) | Tahap Design, Development, dan Implementation ADDIE |
| M8 | Dasbor Peneliti S2 (kelola sekolah, kohort, kelas, siswa, cetak kartu kode aktivasi, pelacakan alur TREND/CONSORT, penanda ITT dan PP) serta ekspor Excel (.xlsx) multi-sheet dan CSV sesuai Codebook (anonim, hanya `id_resp`) | Pengolahan data Bab IV dan privasi anak |
| M9 | Halaman Hukum S3 (Kebijakan Privasi, Hapus Akun, Panduan Instal) dan paket PWA serta TWA untuk S1 dan S2 | Syarat rilis Google Play dan lingkup 2 PWA |

### 2.2 Should Have (Memperkuat dan Mempercepat Penyelesaian Disertasi)

| Kode | Fitur | Manfaat Langsung |
|---|---|---|
| S1 | Menu Analisis Statistik Khusus di S2 (`services/stats-engine/analyze.py` berbasis Python SciPy dan Statsmodels) | Menghitung otomatis KR-20, Point-Biserial, Cronbach, I-CVI, S-CVI/Ave, SUS, kesetaraan baseline, uji asumsi, ANCOVA dan Quade ANCOVA (H1 dan H2), Hayes PROCESS Model 4 bootstrap 5.000 (H3), ITT vs PP, efek klaster, dose-response, plus grafik unduh PNG |
| S2 | Sinkronisasi offline-first (Service Worker, IndexedDB Dexie, idempotensi `client_id`) | Nol kehilangan data saat jaringan sekolah terputus atau HP ditutup paksa |
| S3 | Halaman Keluarga S3 (8 kartu obrolan mingguan tanpa akun, token kohort, noindex) dan cetak kartu keluarga QR | Mewujudkan jalur keluarga pada Gambar 3.4 |
| S4 | Layar Kelas proyektor (kode gabung besar, pengatur waktu, hasil agregat anonim Fakta atau Mitos) | Memudahkan fasilitator memandu diskusi 90 menit di kelas |
| S5 | Tiga Lingkaran mingguan (daun semanggi), lencana bergaya stiker koleksi, dan sertifikat digital PDF | Menjaga keterlibatan 8 minggu tanpa leaderboard atau perbandingan antarsiswa |
| S6 | Validasi konten JSON (Zod) dan pemeriksa kemiripan otomatis terhadap butir STD-KQ | Mencegah kebocoran butir instrumen ke kuis atau materi |
| S7 | Pengingat lokal dan push dengan teks netral serta pengaturan jam oleh siswa | Mendukung kebaruan pengingat dan pemantauan diri |

### 2.3 Could Have (Nilai Tambah Visual Gen Z dan Aksesibilitas Lanjutan)

| Kode | Fitur | Catatan |
|---|---|---|
| C1 | Paket aset visual Gen Z lengkap (lembar karakter maskot Saja ekspresif, 16 avatar stiker flora/fauna pesisir Jawa, 8 sampul sesi, infografis tanpa teks, animasi mikro CSS ringan) | Meningkatkan kenyamanan remaja dan skor SUS |
| C2 | Mode Demo berdata sintetis ("Bintang27") untuk peninjau Google Play dan gladi fasilitator | Mempercepat peninjauan Play Store |
| C3 | Pengatur ukuran huruf, glosarium istilah medis interaktif, mode hemat data, dan baca teks bawaan peramban | Meningkatkan aksesibilitas dan inklusivitas |
| C4 | Tata letak desktop adaptif penuh S1 (sidebar, peta belajar mendatar, forum 2 panel) | Kenyamanan optimal di komputer lab sekolah |
| C5 | Kotak Tanya anonim terpisah | Dapat digabung sebagai topik khusus di forum jika waktu padat |

### 2.4 Won't Have (Ditahan sebagai Arsip Keputusan v1.0)

| Kode | Fitur yang Ditahan | Alasan |
|---|---|---|
| W1 | S4 Worker AI Pra-penyaringan (Ollama, `ai_jobs`) dan chatbot LLM untuk siswa | Status D9 mati; menambah beban perawatan dan risiko etik anak |
| W2 | Skor pretest/posttest ke siswa, leaderboard, peringkat, atau pesan pribadi antarsiswa | Merusak keabsahan riset dan keamanan peserta |
| W3 | Skrining formal depresi dan kecemasan (PHQ-A, GAD-7) | Status D8 mati; di luar variabel disertasi |
| W4 | UI manajemen platform multi-organisasi, multi-program, dan jenjang SD/SMA (M8) | Skema DB sudah disiapkan di M0-06, namun UI difokuskan penuh pada `ims-smp` |
| W5 | CMS rich-text editor konten di dalam S2 dan pelatihan fasilitator interaktif penuh di S2 | Konten JSON tervalidasi Git lebih aman; panduan fasilitator cukup halaman ringkas dan PDF |
| W6 | Akun login orang tua dan aplikasi iOS App Store | Di luar lingkup dan menambah beban perlindungan data |

## 3. Identitas Visual Khas SAHAJA (Bright Coastal Youth)

SAHAJA memakai karakter visual yang segar, cerah, dan penuh rasa percaya diri bagi siswa SMP usia 13 sampai 15 tahun. Identitas ini dibedakan secara tegas dari aplikasi kesehatan dewasa bernuansa krem hangat atau hijau tua.

### 3.1 Karakter Visual S1 (Aplikasi Siswa Gen Z)

- **Palet Cerah Terkunci Token (`packages/tokens`):** latar dingin bersih Crisp Sky Cloud (`#F7F9FB`), permukaan kartu putih (`#FFFFFF`) berbingkai tegas (`#E3E8EE`), aksen utama Lagoon Teal (`#0E9594`) dengan tombol berisi Deep Lagoon (`#006766`, kontras 6,7:1), aksen kedua Electric Cobalt (`#2D6CDF`), aksen refleksi Sunny Marigold (`#F5B841`, selalu berteks gelap), umpan balik benar Fresh Mint (`#2FBF71`), dan catatan koreksi hangat Apricot Soft (`#FCEFDD` dan `#E8871E`, tanpa warna merah).
- **Bentuk dan Irama:** kartu sudut membulat `20 px` dengan garis tepi taktil (`1,5 px` sampai `2 px`), tombol pil ramah ibu jari (`min-height: 48 px`), dan aksen visual **Tiga Lingkaran Semanggi** (tiga cincin terpisah untuk Belajar, Berlatih, dan Merenung).
- **Interaksi Akrab Gen Z:**
  - Langkah **Pahami** dikemas sebagai **Story Cards** (ketuk kiri/kanan seperti cerita media sosial, maksimal 80 kata per kartu).
  - Permainan **Fakta atau Mitos?** memakai **kartu balik (flip card)** dengan umpan balik ramah.
  - Aktivitas **Catat Pikiranmu** dan **Keputusanku** dikemas sebagai **Chat-Story interaktif** bersama maskot Saja atau skenario percakapan remaja SMP.
  - **Kuesioner tanpa kesan diteliti:** dilabeli ramah di layar siswa ("Kenalan Awal", "Cek Info Akhir", "Pendapatmu tentang SAHAJA"), dengan jeda penyemangat singkat dari maskot Saja antar bagian, sambil tetap mematuhi aturan ketat 1 butir per layar, verbatim L05, tanpa tombol kembali, dan tanpa tampilan skor.
  - **Maskot Saja dan 16 Avatar Stiker Pesisir Jawa:** gaya ilustrasi komik kasual/stiker modern (kancil, penyu, jalak, perahu, ombak, layang-layang, melati, bintang, dan lainnya) tanpa foto orang nyata dan tanpa anatomi eksplisit.

### 3.2 Karakter Visual S2 (SAHAJA Pendamping dan Dasbor Peneliti)

- **Nuansa Cobalt-Slate Crisp Workspace:** aksen dominan Electric Cobalt (`#2D6CDF`) dipadu Deep Lagoon (`#006766`), latar abu-abu sejuk (`#F7F9FB`), sidebar putih bersih bersekat rapi, kepala tabel abu-abu muda netral (`#F2F2F2`), dan kepadatan data tinggi yang nyaman di layar desktop.
- **Lima Tab Utama Penelitian:** (1) Ringkasan dan Alur TREND/CONSORT; (2) Validasi Ahli Token (L07, L08, L09 CVI) dan Uji Coba (L10, L11 SUS, L12); (3) Keterlaksanaan dan Fidelity (L13, L14); (4) Analisis Statistik Otomatis dengan grafik unduh PNG; (5) Ekspor Excel 7-Sheet dan CSV Codebook.

## 4. Rancangan Backend PHP Laravel 13 dan Python Statistics Engine

Backend tetap menggunakan **PHP 8.4, Laravel 13, PostgreSQL, dan Sanctum** di `V2/backend`, diperluas dengan modul penelitian ADDIE dan layanan statistik Python terisolasi di `V2/services/stats-engine/`:

1. **Migrasi Maju Tambahan (`backend/database/migrations/`):**
   - `instrument_submissions` dan `instrument_submission_items`: menyimpan jawaban mentah dan skor per butir Bagian A, B (STD-KQ 27 butir), C (Sikap 10 butir Likert 5 dengan reverse scoring), dan opsional D (Faktor Risiko), beserta fase (`analysis`, `pilot`, `pretest`, `posttest`), durasi, versi instrumen, kelas tampilan, dan `client_id` idempoten.
   - `expert_validations`: menyimpan undangan token tanpa login untuk validator Ahli Materi (L07), Ahli Media (L08), dan Validasi Isi CVI (L09), lengkap skor per aspek/butir dan catatan revisi.
   - `usability_surveys`: menyimpan Keterbacaan (L10), SUS 10 butir (L11 dengan skor otomatis 0 sampai 100), dan Angket Respon 16 butir + saran (L12).
   - `session_progresses` dan `fidelity_records`: mencatat penuntasan 8 sesi, kehadiran, skor kuis sesi, menit belajar, posting forum, serta isian Observasi (L13) dan Logbook (L14).
2. **Domain PHP Murni dan Layanan Statistik:**
   - `App\Domain\Riset\SkoringInstrumen`: menghitung skor STD-KQ (kunci 27 butir + kategori Baik/Sedang/Kurang), skor Sikap (reverse scoring butir negatif 1, 6, 8, 10 + kategori), skor SUS (0 sampai 100 + adjective rating), serta I-CVI dan S-CVI/Ave secara deterministik dan teruji di Pest.
   - `App\Services\StatistikPythonService`: jembatan aman ke `services/stats-engine/analyze.py` (SciPy dan Statsmodels) dan `export_excel.py` (openpyxl) untuk menghasilkan JSON statistik lengkap dan berkas `.xlsx` 7 sheet.
3. **Keamanan dan Otorisasi:**
   - Setiap endpoint baru di `routes/api.php` wajib melewati Policy Laravel dan uji akses di `backend/tests/Akses/`.
   - Endpoint Portal Validasi Ahli memakai token acak satu-fungsi (`token_hash` di database) yang hanya mengizinkan validator mengisi lembar validasinya sendiri dan tidak pernah bisa membaca data siswa.
   - Ekspor Excel dan CSV hanya memakai `resp_code` (`id_resp`), tanpa pernah menyentuh skema `rahasia`.

## 5. Usulan Teknis Terbuka untuk Dikonfirmasi

1. **Mode Kelas (Polling Ringan vs Reverb WebSocket):** Disarankan memakai polling ringan 5 sampai 10 detik untuk sinkronisasi langkah Mode Kelas karena jauh lebih tahan Wi-Fi sekolah yang sering terputus dan menghemat RAM VPS bersama. Reverb tetap bisa diaktifkan bila dibutuhkan kemudian.
2. **Login Ulang Siswa (Nama Samaran dan PIN 4 Digit):** Kode aktivasi 6 karakter dipakai sekali saat aktivasi awal; masuk ulang menggunakan Nama Samaran dan PIN 4 digit yang dipilih siswa, dengan tombol Reset PIN oleh guru dan mode Ganti Akun untuk komputer lab sekolah.
3. **Format Materi Utama:** Story Cards interaktif dan infografis ringan dijadikan format utama agar ringan dan 100% offline, sementara video pendek berdurasi maksimal 3 menit bersifat pendukung opsional.
