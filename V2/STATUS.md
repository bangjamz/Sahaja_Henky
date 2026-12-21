# STATUS

Catatan serah terima antarsesi dan antaralat, dan satu-satunya catatan status yang mengikat. Cara membuka dan menutup sesi ada di `agen/serah-terima.md`. Perbarui setiap akhir sesi kerja. Tulis fakta: apa yang selesai, apa yang belum diuji, apa yang menunggu keputusan.

## Keadaan saat ini

22 Desember 2026 • Antigravity • Perbaikan PWA ruang siswa (`/siswa/` di `apps/siswa/index.html`, `src/main.tsx`, `public/manifest.webmanifest`, `public/sw.js` cache `sahaja-s1-v2`, ikon Kuncup 192/512/maskable/apple-touch-icon, `twa/twa-manifest.json`, dan `backend/config/services.php` untuk env `SAHAJA_TWA_SHA256_FINGERPRINTS`) selesai, dikomit (`eeaf59a`), dan diterapkan ke produksi VPS sebagai `sahaja-production:compact2` (`healthy`, `Backup selesai 20261221T182416`, 11/11 endpoint HTTPS termasuk `/.well-known/assetlinks.json` dan `/siswa/manifest.webmanifest` lulus HTTP 200; ID 16 kontainer lain dan PID master Nginx 1275 tetap sama; `compact1` tetap tersedia untuk rollback). APK dan AAB TWA bertanda tangan (`SAHAJA-Siswa-v1.5.0-signed.apk`, 1,7 MB; `SAHAJA-Siswa-v1.5.0-bundle.aab`, 1,8 MB) selesai dibangun dengan Bubblewrap 1.28.1 dan terverifikasi `apksigner` skema v2 dan v3 memakai keystore lokal di luar Git (`SAHAJA_KEYSTORE_RAHASIA_LOKAL/`, `chmod 600`, SHA-256 sertifikat `6F:30:42:67:42:76:97:6F:E4:D8:61:74:17:2C:5B:48:4D:69:9D:58:6E:FC:DF:8C:D2:23:BB:53:F7:9C:D3:E4`). Siap diuji langsung di HP Android fisik dan iPhone Safari.

22 Desember 2026 • Codex • [Dua kontainer SAHAJA](infra/compact/README.md) aktif. Gunakan konfigurasi compact. Jangan aktifkan Compose lama pada volume yang sama. Produksi kosong, demo berisi program latihan awal dan 100 peserta sintetis pada program terpisah. Kontrol sintetis hanya punya data pengukuran, keputusan metode pengukuran asli tetap mengikuti protokol.

### Sebelum konsolidasi

21 Desember 2026 • Codex • Web guard-2112 aktif pada demo dan produksi. Login terpisah dari navigasi. Verifikasi profil staf melalui API sebelum membuka rute internal. Demo melayani halaman masuk dan aset tanpa dialog Basic, API data tetap memerlukan sesi. Formulir pendaftaran wali demo tetap diblokir. Gunakan /pendamping/masuk untuk login satu tahap.


21 Desember 2026 • Codex • Produksi dan demo sudah terpisah dan aktif melalui HTTPS. Beranda baru di kedua situs memakai identitas ruang belajar dan judul dari sesi-v1.2.json. Rilis Docker khusus PHP beranda-2112. Pemeriksaan publik lulus, tanpa perubahan data penelitian.

### Riwayat sebelum pengalihan

21 Desember 2026 • Codex • [Uji staging VPS](panduan/staging-vps-1.5.md) memperbarui catatan akses terdahulu. SSH berhasil, pemulihan dan migrasi di lingkungan terisolasi berhasil. Produksi belum dialihkan. Kandidat 1385b22, 63 tes Laravel dan 271 pemeriksaan lulus.

### Catatan sebelum akses VPS tersedia

21 Desember 2026 • Codex • [Pemeriksaan rilis 1.5](panduan/verifikasi-vps-1.5.md). Nginx lokal, PHP-FPM, kompilasi jalur produksi dan 62 tes backend lulus. Akun deploy belum dapat masuk ke VPS. Belum ada deploy.

21 Desember 2026 • Codex • v1.5. Navigasi siswa tiga tab dengan Belajar di tengah, tindakan khusus saat menjawab, empat tombol per dasbor dan dialog Lainnya. Ketentuan tab lama di dokumen 02 disesuaikan dengan arahan Pak Indra. Tampilan desktop tetap memakai menu samping.

Diperbarui oleh Codex pada 21 Desember 2026. Versi 1.4 menambahkan draf terenkripsi, pemulihan nomor terakhir, perbaikan dasbor dan pemeriksaan rilis. [Laporan pengujian](panduan/rilis-1.4.md). Produksi belum berubah.

Versi pengembangan 1.3 • 21 Desember 2026. Dasbor per peran, tahap per kelas, verifikasi izin, penarikan, undangan ahli, L10 sampai L14, progres belajar, tabel berpasangan dan ekspor. Pengujian lokal dengan data rekaan. Produksi belum berubah.

## Riwayat versi sebelumnya

Versi pengembangan 1.2 • 21 Desember 2026. Kelas dikunci secara bawaan. L05, SUS, materi, tautan ahli, catatan L14 dan antrean guru BK tersambung pada cabang fitur. Simulasi dengan data rekaan. Belum dirilis ke VPS. Hasil audit berikut menggambarkan kondisi sebelum revisi.

Diperbarui 20 Desember 2026 oleh Codex. Audit 20 Desember 2026 atas V2 menemukan formulir contoh, pesan bantuan lokal, pencatatan izin otomatis, lengan awal eksperimen serta skor yang bergantung indeks. Empat halaman publik menjawab HTTP 200. Versi produksi dan akun staf tidak diperiksa. Catatan rilis 10 Desember di bawah adalah riwayat, bukan hasil uji lapangan.

Catatan sesi 10 Desember 2026 oleh Antigravity (Gemini) bersama Pak Indra.

- Tahap: PR #5 (`fitur/m0-08-moscow-desain-dan-backend`) sudah **digabung ke `main`** dan **berjalan live di VPS produksi (`https://appsahaja.my.id`)** melalui proyek Docker terisolasi `sahaja-prod` di `/srv/sahaja` (`127.0.0.1:8120`) dengan Nginx reverse proxy dan sertifikat HTTPS Let's Encrypt aktif.
- **Deployment Produksi VPS (`https://appsahaja.my.id`, 10 Desember 2026):**
  - Proyek Docker `sahaja-prod` (`db` Postgres 17, `redis` 7, `php` 8.4 + Python `numpy`/`scipy`/`statsmodels`/`openpyxl`, `queue`, `scheduler`, `web` Nginx SPA S1 + S2) berjalan terisolasi di `/srv/sahaja` dan hanya membuka port loopback `127.0.0.1:8120` (kontainer lain di VPS tidak tersentuh).
  - Nginx vhost terpisah `/www/server/panel/vhost/nginx/appsahaja.my.id.conf` meneruskan HTTPS (`TLSv1.2`/`TLSv1.3`, header keamanan UU PDP dan OWASP, redirect HTTP 301 ke HTTPS) untuk domain tunggal `appsahaja.my.id` dan `www.appsahaja.my.id` (S1 di `/`, S2 di `/pendamping/`, S3 di `/situs`, `/privasi`, `/hapus-akun`, `/keluarga/{token}`, API di `/api`, health check `/up`, TWA `/.well-known/assetlinks.json`).
  - Seluruh 10 migrasi basis data lulus, cache Laravel optimal, Python Statistics Engine terverifikasi (`PYTHON_STATS_OK`), dan seluruh endpoint HTTPS merespons `HTTP 200`.
  - Kredensial produksi (`DB_PASSWORD`, `APP_KEY`) disimpan terisolasi dengan izin `600` di `/srv/sahaja/V2/*/.env` pada VPS serta cadangan lokal di Mac Pak Indra (`~/Downloads/ClaudeOS/Disertasi/Henky/SAHAJA_KREDENSIAL_RAHASIA_LOKAL.txt`), tidak pernah masuk ke Git.
- **Implementasi Produksi S1 (`apps/siswa`) dan PWA/TWA:**
  - Aset visual lokal di `apps/siswa/public/aset/` (`maskot-saja.png`, `maskot-haja.png`, `panggung-pesisir.png`, `ilustrasi-sesi3.png`).
  - Seluruh layar inti tersedia: `Aktivasi.tsx` (`/aktivasi`: kode 6 karakter, assent 4 kartu, nama samaran + PIN 4 digit), `Instrumen.tsx` (`/kuesioner`: imersif 1 butir/layar tanpa tombol kembali dan tanpa skor, antrean lokal, penanda `[CONTOH]`), `Beranda.tsx` (Companion Stage Saja dan Haja, Misi Minggu Ini + Gabung Sesi Kelas, Tiga Lingkaran, Atur Napas, Klaster Emosi Apple Watch), `PetaBelajar.tsx` (`/belajar`) dan `DetailSesi.tsx` (`/belajar/sesi/:no`: 6 langkah L17, Story Cards, Fakta/Mitos, Chat-Story CBT, Kuis tanpa warna merah, Bawa Pulang), `Forum.tsx` (`/forum`: pra-moderasi + blokir data pribadi), `Aku.tsx` (`/aku`), serta `Bantuan.tsx` (`/bantuan`).
  - PWA siap dipasang (`public/manifest.webmanifest`, `public/sw.js`, registrasi SW di `main.tsx`) dan konfigurasi paket APK/AAB Android (`apps/siswa/twa/twa-manifest.json` dan `apps/siswa/twa/README.md`).
- **Implementasi Produksi S2 (`apps/pendamping`) dan PWA/TWA:**
  - Seluruh layar inti tersedia: `BerandaPendamping.tsx` (`/`), `SesiDanKelas.tsx` (`/sesi` dan `/kelas`: kendali 6 langkah L17 dan Layar Proyektor 16:9 anonim), `Moderasi.tsx` (`/moderasi`), `Eskalasi.tsx` (`/eskalasi`: protokol L15), `LogbookObservasi.tsx` (`/logbook`: L13 dan L14), `KelolaSiswa.tsx` (`/kelola/siswa`: consent L02, cetak kartu kode, reset PIN), serta 4 halaman Dasbor Peneliti ADDIE (`DasborPeneliti.tsx`, `ValidasiDanUsability.tsx`, `AnalisisStatistik.tsx`, `EksporData.tsx`).
  - PWA (`public/manifest.webmanifest`, `public/sw.js`) dan konfigurasi TWA Android (`apps/pendamping/twa/twa-manifest.json`).
- **Implementasi S3 Situs SAHAJA (Laravel Blade, `backend/resources/views/situs/`):**
  - `SitusController` dan `routes/web.php`: Halaman Depan dan panduan instal (`/`), Halaman Keluarga 8 kartu obrolan tanpa akun dan `noindex` (`/keluarga/{token}`), Kebijakan Privasi (`/privasi`), Hapus Akun dan Data (`/hapus-akun`), serta Digital Asset Links untuk TWA Android (`/.well-known/assetlinks.json`).
- **Backend Operasional Laravel (`backend/`):**
  - Ditambahkan migrasi `2026_12_10_100000_create_operational_sahaja_tables.php` (`mood_checkins` dengan `note_enc` terenkripsi, `help_requests`, `forum_posts`, `escalations`), 4 model, `AktivitasSiswaController`, `ModerasiController`, rute API siswa dan moderasi staf, serta uji akses `tests/Akses/OperasionalAksesTest.php`.
- **Dokumen baru:** `Rencana Apps/14 MoSCoW dan Penyelarasan Disertasi.md` mengunci prioritas MoSCoW (Must Have, Should Have, Could Have, Won't Have) berdasar basis minimum disertasi dr. Henky, menetapkan identitas visual khas SAHAJA ("Bright Coastal Youth" untuk S1 Gen Z dan "Cobalt-Slate Workspace" untuk S2, berbeda total dari e-Lentera), serta merinci Dasbor Peneliti ADDIE 5-tab.
- **Pratinjau Desain Interaktif Khas SAHAJA v0.2 (`design-preview/`):** S1 (`siswa.html`) dirombak ke **Arah C (Hybrid Neo-Playful)** dengan default **Light Mode** cerah dan toggle **Dark Mode (Midnight Coastal)**, **Companion Stage Header** berlatar ilustrasi pesisir lokal (`assets/panggung-pesisir.png`) dan Maskot Saja dan Haja (remaja laki-laki dan remaja perempuan berhijab, `assets/maskot-saja.png` dan `assets/maskot-haja.png`), **Bento Grid color-blocked**, **Floating Pill Dock** (*frosted glass*), **Emotion Bubbles** dengan **Bottom Sheet** ala Vaul, **Peta Pulau 8 Sesi berliku**, **Story Cards** bergambar (`assets/ilustrasi-sesi3.png`), **Flip Card 3D**, **Chat-Story CBT**, **Atur Napas**, **Kuis 3D tactile + konfeti canvas** (tanpa warna merah), serta ikon duotone bergaya Phosphor Duotone (MIT) di `shared-assets.js` dan `assets/manifest.json`. S2 (`pendamping.html`) memakai workspace Cobalt-Slate (Dasbor TREND/CONSORT, Validasi CVI/SUS, Menu Analisis Statistik + grafik unduh PNG, Ekspor Excel 7-sheet dan CSV Codebook, Mode Kelas dan Layar Proyektor, Moderasi 2-panel dan Eskalasi L15), plus S3 (`validasi.html`) Portal Validasi Ahli Token. Seluruh data pratinjau bertanda `[CONTOH]`.
- **Python Statistics Engine dan Ekspor Excel (`services/stats-engine/`):** dibuat `analyze.py` (KR-20, Point-Biserial, Cronbach, I-CVI/S-CVI, SUS, kesetaraan baseline, uji asumsi Shapiro-Wilk/Levene/Homogeneity of Slopes, ANCOVA dan Quade ANCOVA untuk H1 dan H2, Hayes PROCESS Model 4 bootstrap 5.000 untuk H3, ITT vs PP, efek klaster, dose-response) dan `export_excel.py` (7 sheet `.xlsx` berheader `#F2F2F2` sesuai Codebook). Keduanya sudah diuji lokal pada data sintetis `[CONTOH]` dan lulus.
- **Perluasan Backend PHP Laravel 13 (`backend/`):** ditambahkan migrasi maju `2026_12_07_100000_create_research_addie_tables.php`, 5 model (`InstrumentSubmission`, `UsabilitySurvey`, `ExpertValidation`, `SessionProgress`, `FidelityRecord`), skoring domain PHP murni (`App\Domain\Riset\SkoringInstrumen`), layanan jembatan Python (`App\Services\StatistikPythonService`), `ProgramPolicy`, `PenelitianController` (`ringkasan`, `statistik`, `eksporExcel`, `buatUndanganValidasi`), `ValidasiAhliController` (portal token L07/L08/L09), `SimpanValidasiAhliRequest`, `BuatUndanganValidasiRequest`, `ContohRisetSeeder` (data sintetis `[CONTOH]` 4 sekolah dan 24 siswa untuk uji lokal), serta uji unit dan uji akses Pest (`SkoringInstrumenTest`, `PenelitianAksesTest`, `ValidasiAhliAksesTest`).
- **Hasil pemeriksaan 10 Desember 2026 di Mac (HIJAU PENUH):**
  - `pnpm cek` **HIJAU**: 17 tugas frontend (`tipe`, `lint`, `uji` Vitest) lulus dalam 1,8 detik; `cek-teks` **76 berkas bersih**; Laravel **Pint** lulus; **Larastan level 6** (`phpstan`) **0 galat**; **Pest 50 uji lulus (147 assertions)** memakai PostgreSQL 15 lokal (`sahaja_test`), termasuk uji langsung Python Statistics Engine, unduh binary Excel `.xlsx` 7-sheet, portal token validasi ahli, dan enkripsi catatan perasaan serta blokir nomor HP di forum.
  - `pnpm api:tipe` **HIJAU**: `packages/api/openapi.json` dan `packages/api/src/schema.d.ts` diperbarui untuk seluruh endpoint baru.
  - `pnpm build` **HIJAU**: Web PWA S1 (`apps/siswa/dist`, 128,79 KB gzip) dan S2 (`apps/pendamping/dist`, 112,89 KB gzip) terbangun utuh.
  - Catatan lingkungan lokal: `node_modules/` dan `backend/vendor/` sudah dipasang ulang secara lokal (atas izin Pak Indra) dan 6 berkas terlacak yang berstatus iCloud `dataless` dipulihkan dari HEAD git lokal; basis data lokal `sahaja_test` dan peran `sahaja` dibuat pada PostgreSQL 15 lokal.
- **M0-02 sampai M0-07 (sudah di `main`, PR #4):** monorepo pnpm/Turbo, `packages/tokens`, `packages/ui`, cangkang S1 dan S2, backend Laravel awal, `tools/cek-teks`. Berkas CI `.github/workflows/cek.yml` tetap belum dikomit (menunggu izin `workflow` token `gh`).
- **Belum diuji:** build APK/AAB aktual lewat `npx @bubblewrap/cli build` (tinggal dijalankan sekarang karena HTTPS `https://appsahaja.my.id` sudah aktif); pemisahan hak pengguna PostgreSQL untuk skema `rahasia`; pembesaran huruf 200%; perangkat Android nyata; perpanjangan otomatis cron Certbot SSL untuk `appsahaja.my.id`.
- **Cermin Google Drive:** tidak diubah pada sesi ini (mengikuti keputusan penundaan 12 November 2026).

## Keadaan repo

Cabang fitur/m1-04-pengukuran-sahaja. Duplikat lokal lama di luar perubahan dibiarkan.

- Pada awal audit, main lokal dan GitHub main sama di 2ed384e. Perubahan cache Python dan berkas tidak terlacak yang telah ada tidak diubah. Audit hanya menambah dokumentasi repo. Tidak ada komit atau rilis.

- Repo GitHub: `bangjamz/Sahaja_Henky`, cabang utama `main` (PR #4 dan PR #5 sudah digabung).
- Deployment aktif: VPS Hostinger `193.168.195.87`, folder `/srv/sahaja`, proyek Docker `sahaja-prod`, domain `https://appsahaja.my.id`.
- Berkas belum terlacak dari sesi sebelumnya (tidak disentuh): `.github/` dan sekitar 145 berkas duplikat berakhiran ` 2.*`.

## Sedang dikerjakan

Panduan pesan lokal diperbarui. Pengujian akses pendamping selesai.

## Menunggu keputusan

Usulan 20 Desember. Cocokkan versi protokol dengan L02, L03, L05, L09 dan L11, otorisasi media elektronik, pembagian tugas guru dan BK serta alokasi sekolah. Selaraskan waktu pengukuran dan 5.000 pengambilan ulang. Status K, D dan T tetap mengikuti pemilik keputusan.

Lihat `Rencana Apps/12 Catatan Keputusan.md`. Yang menghambat mulai koding instrumen dan aktivasi final: D1 (instrumen di aplikasi), D2 (nama dan domain), D4 (akun Google Play), D10 (siapa fasilitator), D11 (perangkat siswa saat sesi). Tambahan: D16 (tujuan cadangan di luar VPS) sebelum M0-12.

Usulan tambahan dari sesi 7 Desember 2026 (lihat `Rencana Apps/14 MoSCoW dan Penyelarasan Disertasi.md`):
- **Mode Kelas (polling ringan vs Reverb WebSocket):** disarankan polling ringan 5 sampai 10 detik untuk ketahanan terhadap Wi-Fi sekolah dan efisiensi RAM VPS bersama.
- **Login ulang siswa (Nama Samaran dan PIN 4 digit):** kode aktivasi 6 karakter hanya sekali di awal; masuk ulang memakai Nama Samaran dan PIN 4 digit plus tombol Ganti Akun untuk lab komputer.
- **Layanan Python Statistics Engine di Docker VPS:** menambah Python 3 beserta `numpy`, `scipy`, `statsmodels`, dan `openpyxl` pada citra backend atau kontainer khusus agar endpoint `/api/penelitian/{program}/statistik` dan `/ekspor/excel` berjalan di staging dan produksi.
- **Isolasi folder `node_modules` dan `vendor` dari iCloud Drive:** agar tidak terjadi status `dataless` dan berkas duplikat ` 2.*`, disarankan mengatur Keep Downloaded atau memindahkan repo kerja aktif ke lokasi lokal yang tidak disinkronkan iCloud.

Usulan sebelumnya dari M0 (13 November 2026) yang masih menunggu konfirmasi:
- **Fon:** paket npm `@fontsource-variable/plus-jakarta-sans` (dihos sendiri, subset Latin).
- **Lengan kohort ke siswa:** `GET /api/siswa/saya` mengembalikan `arm` untuk mode kontrol (kata "kontrol" tidak ditampilkan di UI).
- **Aksi CI pihak ketiga:** `shivammathur/setup-php` dan `pnpm/action-setup` hanya di CI.
- **Docker di Mac:** pemasangan Docker Desktop atau OrbStack untuk bukti M0-06.
- **Berkas duplikat:** pembersihan sekitar 145 berkas ` 2.*` yang tidak terlacak git.

## Langkah berikutnya

1. Siapkan akun peneliti produksi dan kelas setelah sekolah serta penugasan dipastikan. Jangan membagikan akun admin.
2. Atur pembaruan sertifikat demo sebelum 21 Maret 2027.

### Arsip pekerjaan sebelum pengalihan

Cabang fitur/m1-04-pengukuran-sahaja. Konfirmasi status akun lama dan cakupan fasilitator sebelum rilis. Pemisahan hak database dan izin volume produksi belum diterapkan.

Versi 1.5 selesai di cabang fitur/m1-04-pengukuran-sahaja. Pengujian APK fisik dan staging belum dilakukan.

M1-04 v1.4 selesai lokal. Tersisa pemeriksaan VPS dan uji staging. HTTPS /up 200, akses SSH deploy ditolak.

M1-04 versi 1.3 selesai untuk telaah. Uji terpadu di lingkungan sekolah masih diperlukan.


Audit dokumen dan simulasi selesai di folder disertasi. Tidak ada paket implementasi yang diambil. Rincian di bawah merupakan serah terima sebelumnya.

- **Deployment Produksi Awal SAHAJA** | Alat: Antigravity | Cabang: `main` | Tanggal: 10 Desember 2026.
- Status: **LIVE** di `https://appsahaja.my.id` (S1), `https://appsahaja.my.id/pendamping/` (S2), dan `https://appsahaja.my.id/situs` (S3). Siap diuji langsung di HP/browser, dilanjutkan penyambungan data lapangan, atau build APK/AAB TWA.



Uji migrasi pada salinan terisolasi, verifikasi bukti wali dan kesiapan petugas BK, periksa ulang data lama serta pemulihan sesi di perangkat sekolah. Cocokkan protokol versi 1 dengan pengukuran digital.

1. Verifikasi penanganan bantuan L15 dan batasi akses per kelas, kelompok serta waktu.
2. Pisahkan undangan, izin wali, kesediaan siswa dan penetapan kelompok.
3. Uji L05, nilai kosong, penomoran butir, penerimaan server dan ekspor ulang.
4. Terapkan skala ahli 1 sampai 4, alur SUS dan keterlaksanaan. Pisahkan contoh dari penelitian.
5. Cocokkan keluaran analisis dengan rencana yang disahkan sebelum rilis.

### Daftar lama 10 Desember untuk penelusuran

1. Pak Indra meninjau pratinjau desain khas SAHAJA di `V2/design-preview/index.html` (`siswa.html`, `pendamping.html`, dan `validasi.html`) untuk memberi masukan warna, tata letak Gen Z, dan Dasbor Peneliti.
2. Pastikan folder `V2/backend/vendor` dan `V2/node_modules` terunduh penuh secara lokal (klik kanan folder `V2` di Finder lalu pilih Keep Downloaded, atau pasang ulang dependensi), lalu jalankan `pnpm cek` dan `pnpm api:tipe` sampai seluruh pemeriksaan hijau.
3. Komit cabang `fitur/m0-08-moscow-desain-dan-backend` dan buat PR ke `main` setelah `pnpm cek` hijau.
4. Sambungkan halaman React produksi di `apps/siswa` (beranda Gen Z, Sesi Story Cards, Kuesioner) dan `apps/pendamping` (Dasbor Peneliti 5-tab, Portal Validasi Token, Analisis Statistik, Ekspor Excel) ke endpoint Laravel yang sudah disiapkan (lanjut M1-05, M1-07, M1-02, M1-03).
5. Tetapkan keputusan penghambat (D1, D2, D4, D10, D11, D16) serta jalankan `gh auth refresh -s workflow` untuk komit `.github/workflows/cek.yml`.

## Riwayat

22 Desember 2026 • Codex • Dua kontainer sehat. Uji login, pemisahan hak akses, mulai ulang demo, analisis dan Excel 100 pasangan lulus. Cadangan terenkripsi disalin ke Drive privat dan dicocokkan SHA-256.

21 Des 2026 • Codex • 13 tes pendamping lulus. Chromium 390 dan 1250 px, delapan jalur tamu per situs. Admin produksi menuju Beranda, peneliti dan fasilitator demo menuju ruang masing-masing.

21 Des 2026 • Codex • Beranda produksi dan demo. 64 tes Laravel, 305 pemeriksaan, lima lebar layar dan uji akses publik lulus.

21 Des 2026 • Codex • v1.3, 59 tes Laravel, 236 pemeriksaan. Alur siswa, peneliti, fasilitator, pilot dan L09 diuji lokal. Perubahan skor dari tabel dan Excel dibandingkan. Simulasi lokal tidak dibawa ke produksi.

21 Des 2026 • Codex • M1-04 v1.2. pnpm cek dan pnpm build lulus dengan PostgreSQL sementara, 56 tes backend dan 199 pemeriksaan. Tidak ada data lapangan.

| Tanggal | Oleh | Ringkasan |
|---|---|---|
| 21 Okt 2026 | Claude | Rencana Apps versi 2.0 (9 dokumen) |
| 24 Okt 2026 | Claude | Checkpoint App 1: telaah proposal untuk aplikasi, visi platform, modul AI opsional, UI gaya aplikasi kesehatan (diskusi) |
| 11 Nov 2026 | Claude | Rencana Apps versi 2.1, berkas alat pengembang AI, peran peninjau |
| 12 Nov 2026 | Claude | Cermin Rencana Apps 2.1 ke Google Drive |
| 12 Nov 2026 | Claude | Versi 2.2: backend Laravel dan PostgreSQL di VPS sendiri, berkas 13 |
| 12 Nov 2026 | Claude Code | Pasang `.claude/`, komit repo, PR #1 digabung ke `main`, galeri tetap di `docs/`, label versi 01, 09, 10, 11 diselaraskan ke 2.2 |
| 12 Nov 2026 | Claude Code | Protokol serah terima antaralat (`agen/serah-terima.md`), penunjuk untuk Antigravity dan Gemini, cermin Drive ditunda |
| 13 Nov 2026 | Claude Code | M0-02 sampai M0-07 di cabang `fitur/m0-fondasi`: monorepo, token, komponen dasar, cangkang S1 dan S2, backend Laravel dengan uji akses, pemeriksa aturan tulis; berkas CI belum dikomit (izin workflow); `pnpm cek` dan `pnpm uji:alur` hijau di Mac, Docker belum diuji |
| 7 Des 2026 | Antigravity | Cabang `fitur/m0-08-moscow-desain-dan-backend` (belum dikomit): tambah dokumen MoSCoW (`Rencana Apps/14`), pratinjau desain v0.2 S1/S2/S3 dengan duo maskot Saja dan Haja + klaster emosi Apple Watch + menu bar bawah solid (`design-preview/`), Python Statistics Engine dan Ekspor Excel 7-sheet (`services/stats-engine/`), implementasi produksi awal S1 (`Beranda`, `TigaLingkaran`, `KlasterEmosi`, `PetaBelajar`, `Bantuan`) dan S2 (`DasborPeneliti`, `ValidasiDanUsability`, `AnalisisStatistik`, `EksporData`), serta perluasan backend Laravel ADDIE (`migrations`, `SkoringInstrumen`, `StatistikPythonService`, `ProgramPolicy`, `PenelitianController` termasuk buat token validator, `ValidasiAhliController`, `ContohRisetSeeder`, uji Pest). `cek-teks` (71 berkas), `pint`, `php -l`, dan uji Python lulus; `pnpm cek` penuh belum hijau karena ribuan berkas `vendor/` dan `node_modules/` berstatus iCloud `dataless` |
| 10 Des 2026 | Antigravity | Melengkapi seluruh layar inti produksi S1 (`Aktivasi`, `Instrumen`, `DetailSesi` 6 langkah L17, `Forum`, `Aku`), S2 (`BerandaPendamping`, `SesiDanKelas` + Layar Proyektor, `Moderasi`, `Eskalasi`, `LogbookObservasi`, `KelolaSiswa`), S3 Situs Blade (`beranda`, `keluarga`, `privasi`, `hapus-akun`, `assetlinks.json`), PWA (`manifest.webmanifest` + `sw.js`), konfigurasi paket APK/AAB TWA (`twa-manifest.json`), serta tabel dan API operasional Laravel (`AktivitasSiswaController`, `ModerasiController`, `OperasionalAksesTest`). Pasang ulang lokal `node_modules` dan `vendor`, lalu verifikasi penuh: `pnpm cek` HIJAU (17 frontend, 76 `cek-teks`, Pint, Larastan level 6 nol galat, Pest 50 uji / 147 assertions), `pnpm api:tipe` HIJAU, dan `pnpm build` HIJAU (S1 128,79 KB gzip, S2 112,89 KB gzip) |
| 10 Des 2026 | Antigravity | Menggabungkan PR #5 ke `main` dan men-deploy SAHAJA ke VPS produksi Hostinger (`193.168.195.87`, `/srv/sahaja`, proyek Docker terisolasi `sahaja-prod`, port loopback `127.0.0.1:8120`) pada domain `https://appsahaja.my.id` (S1 di `/`, S2 di `/pendamping/`, S3 di `/situs`, `/privasi`, `/hapus-akun`, `/keluarga/{token}`, API di `/api`) dengan Nginx vhost terpisah dan SSL Let's Encrypt. Migrasi 10 tabel, Python Statistics Engine (`numpy`, `scipy`, `statsmodels`, `openpyxl`), dan seluruh endpoint HTTPS terverifikasi `HTTP 200`; kontainer aplikasi lain di VPS tidak tersentuh |
| 10 Des 2026 | Antigravity | Menambahkan sistem autentikasi penuh staf (`AuthStafController`, `KelolaStafController`, `BuatSuperAdminCommand`), aktivasi/masuk ulang siswa dan reset PIN (`AuthSiswaController`), formulir Informed Consent L02 Digital Orang Tua (`/izin-orangtua`) beserta bukti cetak noindex (`/izin-orangtua/cetak/{kode}`) dan tabel terenkripsi `parent_consents`, serta halaman S2 `AkunDanMasuk`, `KelolaPengguna`, `KelolaSiswa` (terhubung API L02), dan `BantuanDanPanduan` (Onboarding dan FAQ). `pnpm cek` HIJAU PENUH (53/53 uji Pest / 174 assertions, Larastan nol galat, 78 `cek-teks`), di-deploy live ke `https://appsahaja.my.id`, dan akun Super Admin awal diprovisi aman (kredensial tersimpan lokal `chmod 600`) |
| 20 Des 2026 | Codex | Audit sumber dan uji sintetis fungsi PHP. Kunci yang sama menghasilkan 27 dan 16. Simulasi terpisah di folder disertasi, 06 Audit SAHAJA 20 Des 2026. pnpm cek dan pengujian produksi tidak dijalankan. |

21 Desember 2026 • Codex • v1.4. pnpm cek dan build lulus pada salinan bersih, 61 tes Laravel, 255 pemeriksaan, 22 tes Chromium lulus. Pemulihan simulasi dan migrasi lokal dari main berhasil.

21 Desember 2026 • Codex • v1.5. Kedua build, 17 tugas frontend dan 22 skenario Playwright lulus. Pemeriksaan tambahan dasbor pada 320, 360, 390, 430, 768 dan 1200 piksel. Produksi belum berubah.

21 Desember 2026 • Codex • Uji Nginx lokal dan hak dua peran PostgreSQL terpisah. Pemeriksaan unggahan dan konfigurasi Docker diperbarui. HTTPS 200, SSH ditolak.

21 Desember 2026 • Codex • Pemulihan arsip, migrasi PostgreSQL 17, pemeriksaan rute dan uji peran berhasil pada staging VPS. Lihat panduan/staging-vps-1.5.md.
