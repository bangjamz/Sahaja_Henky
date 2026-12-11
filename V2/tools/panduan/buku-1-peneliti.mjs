import { buatCoverHtml, cetakPdfDuaPass, cssDasar, gambarDataUri, muatAsetCover, penanda } from './render-pdf.mjs'

export async function bangunBukuPeneliti() {
  const asetCover = await muatAsetCover()
  const img = {
    landing: await gambarDataUri('01-landing-mobile.png'),
    izin: await gambarDataUri('02-izin-orangtua-mobile.png'),
    daftar: await gambarDataUri('03-siswa-daftar-eula-mobile.png'),
    login: await gambarDataUri('13-panel-login-web.png'),
    beranda: await gambarDataUri('14-panel-beranda-web.png'),
    sesi: await gambarDataUri('15-panel-sesi-kelas-web.png'),
    proyektor: await gambarDataUri('16-panel-proyektor-web.png'),
    moderasi: await gambarDataUri('17-panel-moderasi-web.png'),
    eskalasi: await gambarDataUri('18-panel-eskalasi-web.png'),
    dasbor: await gambarDataUri('19-panel-dasbor-peneliti-web.png'),
    statistik: await gambarDataUri('20-panel-statistik-web.png'),
    ekspor: await gambarDataUri('21-panel-ekspor-web.png'),
    siswa: await gambarDataUri('22-panel-kelola-siswa-web.png'),
    konten: await gambarDataUri('23-panel-kelola-konten-web.png'),
    pengguna: await gambarDataUri('24-panel-kelola-pengguna-web.png'),
  }

  const daftarIsi = [
    { id: 'pengantar', label: 'Kata Pengantar', level: 1 },
    { id: 'bab1', label: 'Bab I. Gambaran Umum dan Arsitektur Sistem SAHAJA', level: 1 },
    { id: 'bab1_1', label: '1.1 Tautan Layanan dan Pemisahan Aplikasi', level: 2 },
    { id: 'bab1_2', label: '1.2 Pembagian Peran dan Hak Akses Staf', level: 2 },
    { id: 'bab1_3', label: '1.3 Prinsip Privasi Peserta dan Keamanan Data', level: 2 },
    { id: 'bab2', label: 'Bab II. Masuk Akun, Keamanan Sandi, dan Navigasi Panel', level: 1 },
    { id: 'bab2_1', label: '2.1 Cara Masuk ke SAHAJA Panel dan Lupa Sandi', level: 2 },
    { id: 'bab2_2', label: '2.2 Mengenal Tata Letak Beranda dan Mode Gelap', level: 2 },
    { id: 'bab3', label: 'Bab III. Pengelolaan Siswa, Impor Massal, dan Bukti L02', level: 1 },
    { id: 'bab3_1', label: '3.1 Dua Jalur Pendaftaran Siswa dan Persetujuan Orang Tua', level: 2 },
    { id: 'bab3_2', label: '3.2 Impor Massal Siswa dan Pencetakan Bukti L02', level: 2 },
    { id: 'bab4', label: 'Bab IV. Editor Konten Materi, Kuis, dan Pratinjau HP', level: 1 },
    { id: 'bab4_1', label: '4.1 Menyunting 8 Sesi Edukasi dengan Editor WYSIWYG', level: 2 },
    { id: 'bab4_2', label: '4.2 Mengunggah Gambar, Kartu Fakta atau Mitos, dan Kuis', level: 2 },
    { id: 'bab5', label: 'Bab V. Dasbor Peneliti, Analisis Statistik, dan Ekspor Data', level: 1 },
    { id: 'bab5_1', label: '5.1 Memantau Alur Partisipan TREND/CONSORT dan Retensi', level: 2 },
    { id: 'bab5_2', label: '5.2 Menjalankan Analisis Statistik ANCOVA dan Mediasi', level: 2 },
    { id: 'bab5_3', label: '5.3 Mengekspor Data Anonim ke Excel 7-Sheet dan CSV', level: 2 },
    { id: 'bab6', label: 'Bab VI. Kelola Pengguna Staf dan Pengawasan Lapangan', level: 1 },
    { id: 'bab6_1', label: '6.1 Menambah Akun Fasilitator, Guru BK, dan Peneliti', level: 2 },
    { id: 'bab6_2', label: '6.2 Pengawasan Mode Kelas, Moderasi, dan Eskalasi L15', level: 2 },
    { id: 'bab7', label: 'Bab VII. Pertanyaan yang Sering Diajukan (FAQ)', level: 1 },
  ]

  const daftarGambar = [
    { id: 'g2_1', label: 'Gambar 2.1. Halaman Masuk SAHAJA Panel (Tampilan Web Desktop)' },
    { id: 'g2_2', label: 'Gambar 2.2. Beranda SAHAJA Panel dengan Menu Navigasi dan Pintasan' },
    { id: 'g3_1', label: 'Gambar 3.1. Form Izin Orang Tua Digital (L02) dan Pendaftaran 1 Pintu Siswa' },
    { id: 'g3_2', label: 'Gambar 3.2. Halaman Kelola Siswa, Impor Massal, dan Cetak Bukti L02' },
    { id: 'g4_1', label: 'Gambar 4.1. Editor Konten WYSIWYG dan Pratinjau Langsung Layar HP Siswa' },
    { id: 'g5_1', label: 'Gambar 5.1. Dasbor Peneliti untuk Alur TREND/CONSORT dan Kelengkapan Sekolah' },
    { id: 'g5_2', label: 'Gambar 5.2. Halaman Analisis Statistik ANCOVA, Quade ANCOVA, dan Mediasi' },
    { id: 'g5_3', label: 'Gambar 5.3. Halaman Ekspor Paket Excel 7-Sheet Anonim dan CSV' },
    { id: 'g6_1', label: 'Gambar 6.1. Halaman Kelola Pengguna dan Penetapan Peran Staf' },
    { id: 'g6_2', label: 'Gambar 6.2. Pengawasan Sesi Mode Kelas 90 Menit dan Layar Proyektor 16:9' },
  ]

  const daftarTabel = [
    { id: 't1_1', label: 'Tabel 1.1. Daftar Alamat Layanan Web Aplikasi SAHAJA' },
    { id: 't1_2', label: 'Tabel 1.2. Matriks Peran dan Hak Akses Pengguna SAHAJA Panel' },
    { id: 't3_1', label: 'Tabel 3.1. Perbandingan Jalur Pendaftaran Mandiri dan Impor Massal Admin' },
    { id: 't5_1', label: 'Tabel 5.1. Struktur 7 Lembar Kerja (Sheet) pada File Ekspor Excel Peneliti' },
  ]

  const buatHtml = (hal) => {
    const h = (id) => (hal[id] ? String(hal[id]) : '...')
    return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Panduan Peneliti dan Administrator Aplikasi SAHAJA</title>
  <style>${cssDasar('A4')}</style>
</head>
<body>

  <!-- COVER -->
  ${buatCoverHtml({
    tema: 'peneliti',
    labelBuku: 'BUKU PANDUAN 1 · PENELITI DAN ADMINISTRATOR',
    judul: 'Panduan Operasional dan Penelitian Aplikasi SAHAJA',
    subjudul:
      'Petunjuk resmi pengelolaan sistem, pendaftaran peserta dan bukti izin orang tua (L02), penyuntingan materi 8 sesi, pemantauan alur penelitian, analisis statistik, serta ekspor data anonim pada SAHAJA Panel.',
    metaBaris: [
      { k: 'Sasaran', v: 'Peneliti Utama (Super Admin) dan Tim Peneliti' },
      { k: 'Alamat Panel', v: 'https://appsahaja.my.id/pendamping/' },
      { k: 'Versi Aplikasi', v: 'Versi 2.2 (Edisi Desember 2026)' },
      { k: 'Sifat Dokumen', v: 'Internal Tim Peneliti dan Administrator' },
    ],
    kakiBaris: [
      'Program Pengembangan Model Edukasi Kesehatan Remaja Berbasis <em>Mobile App</em> (SAHAJA)',
      'Program Studi Doktor Kesehatan Masyarakat, Fakultas Kedokteran, Universitas Negeri Semarang',
    ],
    aset: asetCover,
  })}

  <!-- KATA PENGANTAR -->
  <section class="halaman-baru">
    ${penanda('pengantar')}
    <p class="label-bab">Bagian Awal</p>
    <h1>Kata Pengantar</h1>
    <p>
      Buku panduan ini disusun sebagai acuan operasional bagi Peneliti Utama (Super Admin) dan Tim Peneliti dalam mengelola aplikasi SAHAJA (Sahabat Remaja Jaga Diri) melalui SAHAJA Panel. Seluruh fitur yang dijelaskan di dalam buku ini mengikuti rancangan penelitian pengembangan model edukasi pencegahan Infeksi Menular Seksual (IMS) berbasis <em>mobile app</em> untuk siswa Sekolah Menengah Pertama (SMP).
    </p>
    <p>
      Pembahasan disusun secara runtut mulai dari pengenalan arsitektur layanan, tata cara masuk akun dan keamanan sandi, pengelolaan data siswa serta bukti persetujuan orang tua (<em>informed consent</em> L02), penyuntingan materi belajar dan soal kuis dengan editor <em>WYSIWYG</em>, hingga pemantauan dasbor penelitian, analisis statistik, dan ekspor data ke Excel. Setiap bagian dilengkapi tangkapan layar tampilan web desktop dengan penanda nomor agar langkah kerja mudah diikuti.
    </p>
    <p>
      Dokumen ini bersifat internal untuk tim peneliti dan administrator. Untuk kebutuhan pendampingan di ruang kelas oleh fasilitator, guru Bimbingan dan Konseling (BK), serta informasi bagi orang tua, tersedia Buku Panduan 2. Sementara itu, untuk siswa SMP tersedia Buku Panduan 3 dalam format buku saku bergambar ukuran A5.
    </p>
    <p style="margin-top:18px;">
      Semarang, Desember 2026<br/>
      <strong>Tim Pengembang Aplikasi SAHAJA</strong>
    </p>
  </section>

  <!-- DAFTAR ISI -->
  <section class="halaman-baru">
    <p class="label-bab">Navigasi Dokumen</p>
    <h1>Daftar Isi</h1>
    <ul class="daftar-list">
      ${daftarIsi
        .map(
          (item) => `<li class="daftar-item level-${item.level}">
        <span>${item.label}</span>
        <span class="daftar-dots"></span>
        <span class="daftar-hal">${h(item.id)}</span>
      </li>`
        )
        .join('')}
    </ul>
  </section>

  <!-- DAFTAR GAMBAR DAN DAFTAR TABEL -->
  <section class="halaman-baru">
    <p class="label-bab">Indeks Visual</p>
    <h1>Daftar Gambar</h1>
    <ul class="daftar-list">
      ${daftarGambar
        .map(
          (item) => `<li class="daftar-item level-2" style="padding-left:0;">
        <span>${item.label}</span>
        <span class="daftar-dots"></span>
        <span class="daftar-hal">${h(item.id)}</span>
      </li>`
        )
        .join('')}
    </ul>

    <h1 style="margin-top:24px;">Daftar Tabel</h1>
    <ul class="daftar-list">
      ${daftarTabel
        .map(
          (item) => `<li class="daftar-item level-2" style="padding-left:0;">
        <span>${item.label}</span>
        <span class="daftar-dots"></span>
        <span class="daftar-hal">${h(item.id)}</span>
      </li>`
        )
        .join('')}
    </ul>
  </section>

  <!-- BAB I -->
  <section class="halaman-baru">
    ${penanda('bab1')}
    <p class="label-bab">Bab I</p>
    <h1>Gambaran Umum dan Arsitektur Sistem SAHAJA</h1>

    ${penanda('bab1_1')}
    <h2>1.1 Tautan Layanan dan Pemisahan Aplikasi</h2>
    <p>
      Aplikasi SAHAJA dijalankan dalam satu domain utama <code>https://appsahaja.my.id</code> dengan pemisahan jalur akses yang jelas antara publik (siswa dan orang tua) dan staf (peneliti, fasilitator, serta guru BK). Pemisahan ini memastikan siswa hanya melihat lingkungan belajar yang ramah remaja tanpa terpapar istilah penelitian atau antarmuka administrasi. Ringkasan seluruh jalur akses tersaji pada Tabel 1.1.
    </p>

    <div class="tabel-wrap">
      ${penanda('t1_1')}
      <p class="caption-tabel">Tabel 1.1. Daftar Alamat Layanan Web Aplikasi SAHAJA</p>
      <table>
        <thead>
          <tr>
            <th style="width:28%;">Layanan</th>
            <th style="width:36%;">Alamat Tautan (URL)</th>
            <th style="width:36%;">Pengguna dan Kegunaan</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Halaman Utama (<em>Landing Page</em>)</td>
            <td><code>https://appsahaja.my.id/</code></td>
            <td>Publik, siswa, dan orang tua untuk mengenal SAHAJA dan menuju pintu masuk siswa atau form izin orang tua.</td>
          </tr>
          <tr>
            <td>Aplikasi Siswa (PWA)</td>
            <td><code>https://appsahaja.my.id/siswa/</code></td>
            <td>Siswa SMP untuk mendaftar, belajar 8 sesi, berdiskusi di forum, mengisi kuesioner, dan mengunduh sertifikat.</td>
          </tr>
          <tr>
            <td>Form Izin Orang Tua (L02)</td>
            <td><code>https://appsahaja.my.id/izin-orangtua</code></td>
            <td>Orang tua atau wali untuk mengisi persetujuan keikutsertaan anak secara daring dan memperoleh kode aktivasi.</td>
          </tr>
          <tr>
            <td>SAHAJA Panel (Staf)</td>
            <td><code>https://appsahaja.my.id/pendamping/</code></td>
            <td>Super Admin, Peneliti, Fasilitator, dan Guru BK untuk mengelola siswa, konten, kelas, statistik, dan ekspor data.</td>
          </tr>
          <tr>
            <td>Verifikasi Sertifikat Digital</td>
            <td><code>https://appsahaja.my.id/sertifikat/{kode}</code></td>
            <td>Tautan cetak dan verifikasi <em>QR code</em> sertifikat penghargaan peserta yang menyelesaikan program.</td>
          </tr>
        </tbody>
      </table>
    </div>

    ${penanda('bab1_2')}
    <h2>1.2 Pembagian Peran dan Hak Akses Staf</h2>
    <p>
      SAHAJA Panel menerapkan pengaturan hak akses berjenjang (<em>Role-Based Access Control</em>) agar setiap anggota tim bekerja sesuai kewenangannya. Peneliti utama memegang peran Super Admin dengan kendali penuh, termasuk menambah atau menonaktifkan akun staf lain. Pembagian peran tersaji pada Tabel 1.2.
    </p>

    <div class="tabel-wrap">
      ${penanda('t1_2')}
      <p class="caption-tabel">Tabel 1.2. Matriks Peran dan Hak Akses Pengguna SAHAJA Panel</p>
      <table>
        <thead>
          <tr>
            <th style="width:22%;">Peran</th>
            <th style="width:44%;">Menu yang Dapat Diakses</th>
            <th style="width:34%;">Batasan Kewenangan</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Super Admin (Peneliti Utama)</strong></td>
            <td>Seluruh menu: Pendampingan, Penelitian, Statistik, Ekspor Excel, Kelola Siswa, Editor Konten, dan Kelola Pengguna.</td>
            <td>Memiliki kendali penuh atas sistem dan dapat membuat akun staf baru.</td>
          </tr>
          <tr>
            <td><strong>Peneliti</strong></td>
            <td>Dasbor Peneliti, Validasi dan SUS, Analisis Statistik, Kelengkapan Data, Ekspor Excel/CSV, serta pantauan kelas.</td>
            <td>Tidak mengubah konfigurasi akun Super Admin.</td>
          </tr>
          <tr>
            <td><strong>Fasilitator</strong></td>
            <td>Beranda, Sesi dan Panduan Mode Kelas (Proyektor 16:9), Kelasku, Moderasi Forum, dan Logbook Observasi.</td>
            <td>Fokus pada pelaksanaan 8 sesi di kelas; tidak mengelola akun staf.</td>
          </tr>
          <tr>
            <td><strong>Guru BK</strong></td>
            <td>Beranda, Moderasi Forum, Eskalasi L15 (permintaan bantuan rahasia siswa), dan pencatatan tindak lanjut.</td>
            <td>Fokus pada perlindungan siswa dan tindak lanjut rujukan sesuai protokol L15.</td>
          </tr>
        </tbody>
      </table>
    </div>

    ${penanda('bab1_3')}
    <h2>1.3 Prinsip Privasi Peserta dan Keamanan Data</h2>
    <p>
      Peserta penelitian adalah siswa SMP yang termasuk kelompok anak di bawah umur. Oleh karena itu, sistem SAHAJA menerapkan tiga lapisan perlindungan utama: (1) pemisahan tabel identitas asli siswa dengan data jawaban kuesioner penelitian menggunakan kode responden anonim; (2) penghilangan seluruh pelacak iklan atau analitik pihak ketiga; serta (3) penyediaan nama samaran (<em>pseudonym</em>) untuk seluruh aktivitas belajar dan forum kelas. Saat peneliti mengekspor data ke Excel atau CSV, berkas keluaran tidak memuat nama asli siswa maupun nama sekolah dalam bentuk terbuka.
    </p>
  </section>

  <!-- BAB II -->
  <section class="halaman-baru">
    ${penanda('bab2')}
    <p class="label-bab">Bab II</p>
    <h1>Masuk Akun, Keamanan Sandi, dan Navigasi Panel</h1>

    ${penanda('bab2_1')}
    <h2>2.1 Cara Masuk ke SAHAJA Panel dan Lupa Sandi</h2>
    <p>
      Untuk membuka panel pengelolaan, peneliti atau administrator mengakses <code>https://appsahaja.my.id/pendamping/akun</code> melalui peramban laptop atau komputer. Langkah masuk ke dalam sistem ditunjukkan pada Gambar 2.1.
    </p>

    <div class="figur figur-web">
      ${penanda('g2_1')}
      <img src="${img.login}" alt="Halaman Masuk SAHAJA Panel" />
      <p class="caption-gambar"><strong>Gambar 2.1.</strong> Halaman Masuk SAHAJA Panel (Tampilan Web Desktop)</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-merah">1</span> <strong>Kolom Email Staf:</strong> masukkan alamat email terdaftar (contoh akun resmi Super Admin: <code>admin@appsahaja.my.id</code>).<br/>
        <span class="badge-num b-oranye">2</span> <strong>Kolom Kata Sandi:</strong> masukkan kata sandi akun Anda. Demi keamanan, segera ganti kata sandi bawaan setelah masuk pertama kali.<br/>
        <span class="badge-num b-biru">3</span> <strong>Tombol Masuk:</strong> klik untuk memulai sesi kerja. Apabila lupa kata sandi, gunakan tautan pemulihan di bawah tombol untuk menerima tautan atur ulang melalui email resmi <code>admin@appsahaja.my.id</code>.
      </div>
    </div>

    <div class="kotak-info">
      <strong>Catatan Keamanan Akun:</strong> Layanan email resmi SAHAJA sudah terhubung dengan Google Workspace SMTP. Fitur <em>Lupa Kata Sandi</em> akan mengirim tautan atur ulang langsung ke kotak masuk email staf yang terdaftar.
    </div>

    ${penanda('bab2_2')}
    <h2>2.2 Mengenal Tata Letak Beranda dan Mode Gelap</h2>
    <p>
      Setelah berhasil masuk, sistem menampilkan halaman Beranda SAHAJA Panel seperti pada Gambar 2.2. Tata letak desktop memanfaatkan lebar penuh layar (hingga 1440 piksel) agar seluruh kartu ringkasan, tabel penelitian, dan editor konten dapat dibaca dengan leluasa tanpa terpotong.
    </p>

    <div class="figur figur-web">
      ${penanda('g2_2')}
      <img src="${img.beranda}" alt="Beranda SAHAJA Panel" />
      <p class="caption-gambar"><strong>Gambar 2.2.</strong> Beranda SAHAJA Panel dengan Menu Navigasi dan Pintasan</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-biru">1</span> <strong>Menu Samping (<em>Sidebar</em>):</strong> terbagi atas tiga kelompok utama, yaitu <em>Pendampingan</em> (sesi kelas, moderasi, eskalasi, logbook), <em>Penelitian</em> (dasbor, validasi SUS, statistik, ekspor), dan <em>Kelola</em> (siswa, konten, pengguna).<br/>
        <span class="badge-num b-oranye">2</span> <strong>Bilah Atas Kanan:</strong> berisi tombol ubah tema terang atau <em>dark mode</em> (ikon bulan/matahari), tombol bantuan panduan singkat, notifikasi, serta lingkaran profil akun untuk mengganti kata sandi atau keluar.<br/>
        <span class="badge-num b-merah">3</span> <strong>Pintasan Cepat:</strong> akses satu klik menuju Kendali Mode Kelas, Moderasi, Eskalasi L15, Dasbor Peneliti, Analisis Statistik, dan Ekspor Excel 7-Sheet.
      </div>
    </div>
  </section>

  <!-- BAB III -->
  <section class="halaman-baru">
    ${penanda('bab3')}
    <p class="label-bab">Bab III</p>
    <h1>Pengelolaan Siswa, Impor Massal, dan Bukti L02</h1>

    ${penanda('bab3_1')}
    <h2>3.1 Dua Jalur Pendaftaran Siswa dan Persetujuan Orang Tua</h2>
    <p>
      Aplikasi SAHAJA menyediakan dua jalur pendaftaran peserta yang keduanya menyimpan bukti persetujuan orang tua (<em>informed consent</em> L02) secara sah di dalam basis data peneliti. Tampilan sisi orang tua dan siswa pada layar ponsel ditunjukkan pada Gambar 3.1, sedangkan perbandingan kedua jalur diringkas pada Tabel 3.1.
    </p>

    <div class="figur">
      ${penanda('g3_1')}
      <div class="figur-mobile-row">
        <div class="figur-mobile-col figur-mobile-duo">
          <img src="${img.izin}" alt="Form Izin Orang Tua Digital" />
        </div>
        <div class="figur-mobile-col figur-mobile-duo">
          <img src="${img.daftar}" alt="Pendaftaran 1 Pintu EULA Siswa" />
        </div>
      </div>
      <p class="caption-gambar"><strong>Gambar 3.1.</strong> Form Izin Orang Tua Digital L02 (Kiri) dan Pendaftaran 1 Pintu EULA Siswa (Kanan)</p>
      <div class="legenda-anotasi">
        <strong>Kiri (Form Izin Orang Tua <code>/izin-orangtua</code>):</strong> <span class="badge-num b-merah">1</span> identitas orang tua dan anak, <span class="badge-num b-oranye">2</span> alamat email orang tua untuk salinan bukti, <span class="badge-num b-biru">3</span> formulir persetujuan L02 yang otomatis menghasilkan kode aktivasi 6 karakter.<br/>
        <strong>Kanan (Pendaftaran 1 Pintu <code>/siswa/aktivasi</code>):</strong> <span class="badge-num b-merah">1</span> tab <em>Daftar Baru</em> (EULA persetujuan orang tua langsung jadi akun siswa), <span class="badge-num b-oranye">2</span> tab <em>Masuk PIN</em> untuk siswa lama, <span class="badge-num b-biru">3</span> isian nama orang tua yang wajib dicentang persetujuannya sebelum membuat nama samaran dan PIN 4 angka.
      </div>
    </div>

    <div class="tabel-wrap">
      ${penanda('t3_1')}
      <p class="caption-tabel">Tabel 3.1. Perbandingan Jalur Pendaftaran Mandiri dan Impor Massal Admin</p>
      <table>
        <thead>
          <tr>
            <th style="width:24%;">Aspek</th>
            <th style="width:38%;">Jalur 1: Daftar Mandiri (EULA 1 Pintu)</th>
            <th style="width:38%;">Jalur 2: Impor Massal oleh Peneliti/Admin</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Kondisi Lapangan</td>
            <td>Siswa dan orang tua mendaftar langsung dari HP masing-masing.</td>
            <td>Persetujuan orang tua sudah dikumpulkan lewat kertas L02 atau daftar sekolah.</td>
          </tr>
          <tr>
            <td>Cara Kerja</td>
            <td>Orang tua membaca ringkasan L02, mencentang persetujuan, lalu siswa langsung membuat nama samaran dan PIN.</td>
            <td>Admin menempel daftar siswa (atau unggah CSV) di menu <em>Siswa dan Kode Aktivasi</em>, lalu membagikan kartu kode 6 karakter.</td>
          </tr>
          <tr>
            <td>Bukti L02</td>
            <td>Tersimpan otomatis di panel peneliti dan salinannya dikirim ke email orang tua.</td>
            <td>Tersimpan otomatis di panel peneliti dan dapat dicetak massal untuk arsip etik.</td>
          </tr>
        </tbody>
      </table>
    </div>

    ${penanda('bab3_2')}
    <h2>3.2 Impor Massal Siswa dan Pencetakan Bukti L02</h2>
    <p>
      Untuk mendaftarkan satu kelas atau satu sekolah sekaligus, buka menu <strong>Siswa dan Kode Aktivasi</strong> pada kelompok <em>Kelola</em> di bilah samping (Gambar 3.2). Fitur ini sangat membantu saat pelaksanaan uji lapangan di beberapa SMP agar siswa tidak perlu mengetik ulang seluruh biodata satu per satu.
    </p>

    <div class="figur figur-web">
      ${penanda('g3_2')}
      <img src="${img.siswa}" alt="Halaman Kelola Siswa dan Impor Massal" />
      <p class="caption-gambar"><strong>Gambar 3.2.</strong> Halaman Kelola Siswa, Impor Massal, dan Cetak Bukti L02</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-merah">1</span> <strong>Kotak Impor Massal:</strong> tempel daftar siswa berformat koma (<code>Nama Siswa, Kelas, Nama Orang Tua, Email Orang Tua</code>) satu baris per siswa.<br/>
        <span class="badge-num b-oranye">2</span> <strong>Tombol Proses Impor:</strong> klik untuk membuat kode aktivasi 6 karakter secara otomatis bagi seluruh siswa dalam daftar sekaligus.<br/>
        <span class="badge-num b-biru">3</span> <strong>Tabel Daftar Siswa dan Bukti L02:</strong> menampilkan status aktivasi, kode unik, tombol cetak kartu kode kelas, serta tombol <em>Cetak Bukti L02</em> untuk menghasilkan lembar PDF persetujuan orang tua sebagai arsip komite etik.
      </div>
    </div>
  </section>

  <!-- BAB IV -->
  <section class="halaman-baru">
    ${penanda('bab4')}
    <p class="label-bab">Bab IV</p>
    <h1>Editor Konten Materi, Kuis, dan Pratinjau HP</h1>

    ${penanda('bab4_1')}
    <h2>4.1 Menyunting 8 Sesi Edukasi dengan Editor WYSIWYG</h2>
    <p>
      Apabila tim peneliti atau promotor meminta penyesuaian redaksi materi, penambahan ilustrasi, atau perbaikan butir soal kuis setelah tahap uji ahli, peneliti tidak perlu mengubah kode program. Seluruh isi 8 sesi dapat disunting langsung melalui menu <strong>Konten dan Versi</strong> (Gambar 4.1).
    </p>

    <div class="figur figur-web">
      ${penanda('g4_1')}
      <img src="${img.konten}" alt="Editor Konten WYSIWYG dan Pratinjau HP" />
      <p class="caption-gambar"><strong>Gambar 4.1.</strong> Editor Konten WYSIWYG dan Pratinjau Langsung Layar HP Siswa</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-biru">1</span> <strong>Pemilih Sesi (Sesi 1 sampai Sesi 8):</strong> klik nomor sesi yang ingin disunting. Sesi yang sedang aktif ditandai warna biru pekat.<br/>
        <span class="badge-num b-merah">2</span> <strong>Editor Materi <em>WYSIWYG</em>:</strong> ketik atau rapikan teks dengan tombol cetak tebal, miring, subjudul, daftar bernomor, daftar poin, dan tombol <em>Unggah Gambar</em> langsung dari komputer.<br/>
        <span class="badge-num b-oranye">3</span> <strong>Tombol Simpan Perubahan:</strong> menyimpan perubahan ke basis data produksi dan langsung menyinkronkannya ke Aplikasi Siswa serta Layar Proyektor 16:9.<br/>
        <span class="badge-num b-hijau">4</span> <strong>Pratinjau Layar HP Siswa:</strong> menampilkan tampilan nyata materi sebagaimana dilihat siswa di ponsel secara <em>real-time</em> sebelum tombol simpan ditekan.
      </div>
    </div>

    ${penanda('bab4_2')}
    <h2>4.2 Mengunggah Gambar, Kartu Fakta atau Mitos, dan Kuis</h2>
    <p>
      Di bawah kotak materi inti pada Gambar 4.1, gulir layar ke bawah untuk mengelola dua komponen interaktif lainnya: (1) <strong>Kartu Fakta atau Mitos</strong> untuk meluruskan kesalahpahaman umum remaja tentang IMS beserta penjelasan singkatnya; dan (2) <strong>Soal Kuis Sesi</strong> berupa pilihan ganda lengkap dengan kunci jawaban dan umpan balik edukatif. Pastikan selalu memeriksa panel <em>Preview Layar HP Siswa</em> (nomor 4 pada Gambar 4.1) agar panjang paragraf tetap nyaman dibaca di layar ponsel dan tidak terlalu padat.
    </p>
  </section>

  <!-- BAB V -->
  <section class="halaman-baru">
    ${penanda('bab5')}
    <p class="label-bab">Bab V</p>
    <h1>Dasbor Peneliti, Analisis Statistik, dan Ekspor Data</h1>

    ${penanda('bab5_1')}
    <h2>5.1 Memantau Alur Partisipan TREND/CONSORT dan Retensi</h2>
    <p>
      Menu <strong>Dasbor Peneliti</strong> menyajikan ringkasan progres pengumpulan data lapangan secara langsung tanpa menampilkan identitas pribadi siswa (Gambar 5.1). Seluruh metrik diselaraskan dengan kebutuhan pelaporan Bab IV disertasi, mencakup jumlah partisipan <em>intention-to-treat</em> (ITT), kelengkapan <em>pretest</em> dan <em>posttest</em>, kepatuhan dosis <em>per-protocol</em> (minimal 6 dari 8 sesi), serta rerata skor <em>System Usability Scale</em> (SUS).
    </p>

    <div class="figur figur-web">
      ${penanda('g5_1')}
      <img src="${img.dasbor}" alt="Dasbor Peneliti SAHAJA" />
      <p class="caption-gambar"><strong>Gambar 5.1.</strong> Dasbor Peneliti untuk Alur TREND/CONSORT dan Kelengkapan Sekolah</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-biru">1</span> <strong>Kartu Indikator Utama dan Diagram Alur:</strong> memantau jumlah peserta pada setiap tahap (penyaringan L02, aktivasi <em>assent</em> L03, <em>pretest</em>, <em>posttest</em>, dan <em>per-protocol</em>) untuk bahan Gambar 4.9 disertasi.<br/>
        <span class="badge-num b-merah">2</span> <strong>Tabel Kelengkapan per Sekolah:</strong> menampilkan capaian kelompok eksperimen dan kelompok kontrol berdasarkan kode sekolah anonim (misalnya E1, E2, K1, K2).
      </div>
    </div>

    ${penanda('bab5_2')}
    <h2>5.2 Menjalankan Analisis Statistik ANCOVA dan Mediasi</h2>
    <p>
      SAHAJA dilengkapi mesin komputasi statistik berbasis Python (<code>scipy</code> dan <code>statsmodels</code>) yang terpasang di server. Melalui menu <strong>Analisis Statistik</strong> (Gambar 5.2), peneliti dapat melihat hasil uji komparasi ANCOVA (dengan skor <em>pretest</em> sebagai kovariat), alternatif nonparametrik Quade ANCOVA bila asumsi normalitas atau homogenitas tidak terpenuhi, serta analisis jalur mediasi PROCESS Model 4 dengan <em>bootstrapping</em> 5.000 ulangan untuk menguji hipotesis H1, H2, dan H3.
    </p>

    <div class="figur figur-web">
      ${penanda('g5_2')}
      <img src="${img.statistik}" alt="Halaman Analisis Statistik" />
      <p class="caption-gambar"><strong>Gambar 5.2.</strong> Halaman Analisis Statistik ANCOVA, Quade ANCOVA, dan Mediasi</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-biru">1</span> <strong>Judul dan Pilihan Mode Analisis:</strong> memilih himpunan data analisis <em>intention-to-treat</em> (ITT) atau <em>per-protocol</em>.<br/>
        <span class="badge-num b-merah">2</span> <strong>Tombol Jalankan Uji:</strong> memicu perhitungan ulang statistik secara langsung dari data kuesioner terbaru di server.<br/>
        <span class="badge-num b-oranye">3</span> <strong>Tabel Ringkasan Hasil:</strong> menampilkan nilai F, <em>p-value</em>, ukuran efek (<em>partial eta squared</em>), serta interval kepercayaan 95% efek tidak langsung mediasi.
      </div>
    </div>

    <div class="kotak-info peringatan">
      <strong>Catatan Validasi Data:</strong> Sebelum data lapangan asli masuk, halaman Dasbor Peneliti dan Analisis Statistik menampilkan penanda data contoh (<code>[CONTOH]</code>) agar peneliti dapat memeriksa tata letak laporan. Penanda tersebut otomatis hilang saat data responden asli digunakan.
    </div>

    ${penanda('bab5_3')}
    <h2>5.3 Mengekspor Data Anonim ke Excel 7-Sheet dan CSV</h2>
    <p>
      Untuk pengolahan lanjutan menggunakan SPSS, R, atau JASP, peneliti dapat mengunduh paket data lengkap melalui menu <strong>Ekspor Excel dan CSV</strong> (Gambar 5.3). Seluruh berkas keluaran telah melalui proses anonimisasi otomatis sehingga aman dibuka di komputer analisis peneliti. Isi ketujuh lembar kerja Excel dijelaskan pada Tabel 5.1.
    </p>

    <div class="figur figur-web">
      ${penanda('g5_3')}
      <img src="${img.ekspor}" alt="Halaman Ekspor Excel dan CSV" />
      <p class="caption-gambar"><strong>Gambar 5.3.</strong> Halaman Ekspor Paket Excel 7-Sheet Anonim dan CSV</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-biru">1</span> <strong>Ringkasan Paket Ekspor:</strong> menjelaskan isi berkas dan konfirmasi bahwa nama asli siswa telah diganti menjadi kode responden.<br/>
        <span class="badge-num b-merah">2</span> <strong>Tombol Unduh Excel 7-Sheet:</strong> mengunduh satu berkas <code>.xlsx</code> terstruktur siap olah beserta tombol unduh CSV terpisah per instrumen.
      </div>
    </div>

    <div class="tabel-wrap">
      ${penanda('t5_1')}
      <p class="caption-tabel">Tabel 5.1. Struktur 7 Lembar Kerja (Sheet) pada File Ekspor Excel Peneliti</p>
      <table>
        <thead>
          <tr>
            <th style="width:10%;">Sheet</th>
            <th style="width:28%;">Nama Lembar</th>
            <th style="width:62%;">Kandungan Data Anonim</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>1</td><td>Ringkasan Kohort</td><td>Kode responden, kode sekolah, kelompok (1 = eksperimen, 0 = kontrol), status L02/L03, dan jumlah sesi tuntas.</td></tr>
          <tr><td>2</td><td>Pretest STD-KQ</td><td>Jawaban 27 butir pengetahuan IMS dan skor total saat <em>pretest</em>.</td></tr>
          <tr><td>3</td><td>Posttest STD-KQ</td><td>Jawaban 27 butir pengetahuan IMS dan skor total saat <em>posttest</em>.</td></tr>
          <tr><td>4</td><td>Sikap Pencegahan</td><td>Skor butir dan skor total sikap pencegahan IMS pada tahap <em>pretest</em> dan <em>posttest</em>.</td></tr>
          <tr><td>5</td><td>Skor SUS</td><td>10 butir kuesioner <em>System Usability Scale</em> beserta skor konversi 0 sampai 100.</td></tr>
          <tr><td>6</td><td>Keterlibatan Sesi</td><td>Rekam penyelesaian 8 sesi, kehadiran kelas, dan skor kuis per sesi.</td></tr>
          <tr><td>7</td><td>Ringkasan Statistik</td><td>Output otomatis ANCOVA, Quade ANCOVA, dan mediasi PROCESS Model 4 sebagai pembanding cepat.</td></tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- BAB VI -->
  <section class="halaman-baru">
    ${penanda('bab6')}
    <p class="label-bab">Bab VI</p>
    <h1>Kelola Pengguna Staf dan Pengawasan Lapangan</h1>

    ${penanda('bab6_1')}
    <h2>6.1 Menambah Akun Fasilitator, Guru BK, dan Peneliti</h2>
    <p>
      Sebelum intervensi di sekolah dimulai, Super Admin perlu membuatkan akun login untuk fasilitator kelas dan guru BK melalui menu <strong>Pengguna dan Peran</strong> (Gambar 6.1). Setiap staf mendapatkan akun berbasis email masing-masing sehingga seluruh aktivitas moderasi, logbook, dan eskalasi tercatat dengan jejak audit yang jelas.
    </p>

    <div class="figur figur-web">
      ${penanda('g6_1')}
      <img src="${img.pengguna}" alt="Halaman Kelola Pengguna dan Peran" />
      <p class="caption-gambar"><strong>Gambar 6.1.</strong> Halaman Kelola Pengguna dan Penetapan Peran Staf</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-merah">1</span> <strong>Formulir Tambah Pengguna:</strong> isi nama lengkap, alamat email, kata sandi awal, dan pilih peran (Peneliti, Fasilitator, atau Guru BK).<br/>
        <span class="badge-num b-oranye">2</span> <strong>Tombol Tambah Akun:</strong> klik untuk mengaktifkan akun staf baru secara langsung.<br/>
        <span class="badge-num b-biru">3</span> <strong>Tabel Daftar Staf Aktif:</strong> menampilkan seluruh pengguna terdaftar, peran yang disandang, serta tombol ubah peran atau nonaktifkan akun jika penugasan selesai.
      </div>
    </div>

    ${penanda('bab6_2')}
    <h2>6.2 Pengawasan Mode Kelas, Moderasi, dan Eskalasi L15</h2>
    <p>
      Selain mengelola data penelitian, peneliti utama dapat memantau langsung jalannya pertemuan tatap muka di kelas melalui menu <strong>Sesi dan Panduan</strong> (Gambar 6.2), serta mengawasi antrean <strong>Moderasi</strong> forum dan tiket <strong>Eskalasi</strong> Guru BK. Petunjuk langkah demi langkah operasional kelas bagi fasilitator dan guru BK diuraikan lebih rinci pada Buku Panduan 2.
    </p>

    <div class="figur figur-web">
      ${penanda('g6_2')}
      <img src="${img.sesi}" alt="Sesi dan Panduan Mode Kelas" />
      <p class="caption-gambar"><strong>Gambar 6.2.</strong> Pengawasan Sesi Mode Kelas 90 Menit dan Layar Proyektor 16:9</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-merah">1</span> <strong>Tombol Layar Proyektor 16:9:</strong> membuka tampilan layar penuh untuk LCD proyektor kelas yang hanya menampilkan kode gabung dan tahapan sesi tanpa nama siswa.<br/>
        <span class="badge-num b-oranye">2</span> <strong>Alur 6 Tahap Sesi (90 Menit):</strong> memandu fasilitator secara seragam antar sekolah (kesetiaan intervensi) dari tahap Buka hingga Bawa Pulang.<br/>
        <span class="badge-num b-biru">3</span> <strong>Ringkasan Kehadiran:</strong> mencatat siswa yang hadir via aplikasi maupun pencatatan manual bagi siswa tanpa HP.
      </div>
    </div>
  </section>

  <!-- BAB VII: FAQ -->
  <section class="halaman-baru">
    ${penanda('bab7')}
    <p class="label-bab">Bab VII</p>
    <h1>Pertanyaan yang Sering Diajukan (FAQ)</h1>

    <div class="faq-item">
      <p class="faq-q">1. Bagaimana jika saya lupa kata sandi akun Super Admin atau akun staf?</p>
      <p class="faq-a">Pada halaman masuk (Lihat Gambar 2.1), klik tautan <em>Lupa Kata Sandi</em>, masukkan email terdaftar, lalu buka tautan pemulihan yang dikirim otomatis dari <code>admin@appsahaja.my.id</code>. Kata sandi baru akan langsung aktif.</p>
    </div>

    <div class="faq-item">
      <p class="faq-q">2. Apakah perubahan materi di Editor Konten WYSIWYG langsung tampil di HP siswa?</p>
      <p class="faq-a">Ya. Begitu tombol <em>Simpan Perubahan</em> ditekan pada menu Konten dan Versi (Lihat Gambar 4.1), isi sesi, gambar, kartu Fakta atau Mitos, dan soal kuis langsung tersinkron ke Aplikasi Siswa dan Layar Proyektor 16:9 saat halaman dibuka atau dimuat ulang.</p>
    </div>

    <div class="faq-item">
      <p class="faq-q">3. Bagaimana cara mencetak bukti persetujuan orang tua (L02) untuk berkas etik?</p>
      <p class="faq-a">Buka menu <em>Siswa dan Kode Aktivasi</em> (Lihat Gambar 3.2), cari baris siswa pada tabel, lalu klik tombol <em>Cetak Bukti L02</em>. Halaman cetak dapat langsung disimpan sebagai PDF atau dicetak ke kertas A4.</p>
    </div>

    <div class="faq-item">
      <p class="faq-q">4. Apakah data ekspor Excel sudah aman dari kebocoran identitas siswa?</p>
      <p class="faq-a">Ya. Berkas Excel 7-Sheet dari menu Ekspor (Lihat Gambar 5.3) hanya memuat kode responden dan kode sekolah anonim. Nama asli siswa, nama orang tua, dan alamat email tetap terisolasi di basis data terenkripsi.</p>
    </div>

    <div class="faq-item">
      <p class="faq-q">5. Bagaimana jika sebagian siswa di kelas tidak membawa HP saat sesi berlangsung?</p>
      <p class="faq-a">Fasilitator tetap dapat menjalankan sesi menggunakan <em>Layar Proyektor 16:9</em> (Lihat Gambar 6.2) agar seluruh kelas membaca materi bersama, lalu menandai kehadiran siswa tersebut sebagai <em>Manual (tanpa HP)</em> pada daftar hadir.</p>
    </div>

    <div class="faq-item">
      <p class="faq-q">6. Apakah saya bisa mencoba semua fitur sebelum turun ke sekolah menggunakan akun demo?</p>
      <p class="faq-a">Bisa. Sistem menyediakan akun demo terpisah untuk peran Peneliti (<code>peneliti.demo@appsahaja.my.id</code>), Fasilitator (<code>fasilitator.demo@appsahaja.my.id</code>), Guru BK (<code>gurubk.demo@appsahaja.my.id</code>), serta akun siswa demo (<code>BintangDemo</code> dengan PIN <code>1234</code>).</p>
    </div>
  </section>

</body>
</html>`
  }

  return cetakPdfDuaPass({
    namaFile: '01-Panduan-Peneliti-dan-Administrator-SAHAJA-A4.pdf',
    judulHeader: 'Panduan Peneliti dan Administrator Aplikasi SAHAJA',
    ukuran: 'A4',
    buatHtml,
  })
}

if (import.meta.url === `file://${process.argv[1]}`) {
  bangunBukuPeneliti().catch((e) => {
    console.error(e)
    process.exit(1)
  })
}
