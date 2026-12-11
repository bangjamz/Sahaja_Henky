import { buatCoverHtml, cetakPdfDuaPass, cssDasar, gambarDataUri, muatAsetCover, penanda } from './render-pdf.mjs'

export async function bangunBukuPendampingOrtu() {
  const asetCover = await muatAsetCover()
  const img = {
    landing: await gambarDataUri('01-landing-mobile.png'),
    izin: await gambarDataUri('02-izin-orangtua-mobile.png'),
    daftar: await gambarDataUri('03-siswa-daftar-eula-mobile.png'),
    sertifikat: await gambarDataUri('12-sertifikat-mobile.png'),
    login: await gambarDataUri('13-panel-login-web.png'),
    beranda: await gambarDataUri('14-panel-beranda-web.png'),
    sesi: await gambarDataUri('15-panel-sesi-kelas-web.png'),
    proyektor: await gambarDataUri('16-panel-proyektor-web.png'),
    moderasi: await gambarDataUri('17-panel-moderasi-web.png'),
    eskalasi: await gambarDataUri('18-panel-eskalasi-web.png'),
  }

  const daftarIsi = [
    { id: 'pengantar', label: 'Kata Pengantar', level: 1 },
    { id: 'bab1', label: 'Bab I. Mengenal Program Edukasi SAHAJA', level: 1 },
    { id: 'bab1_1', label: '1.1 Tujuan dan Cara Kerja SAHAJA', level: 2 },
    { id: 'bab1_2', label: '1.2 Keamanan dan Perlindungan Privasi Anak', level: 2 },
    { id: 'bab2', label: 'Bab II. Panduan untuk Orang Tua dan Wali Siswa', level: 1 },
    { id: 'bab2_1', label: '2.1 Cara Mengisi Persetujuan Orang Tua (L02)', level: 2 },
    { id: 'bab2_2', label: '2.2 Pendaftaran 1 Pintu Bersama Anak dan Sertifikat', level: 2 },
    { id: 'bab3', label: 'Bab III. Panduan Masuk SAHAJA Panel untuk Guru', level: 1 },
    { id: 'bab3_1', label: '3.1 Masuk Akun Fasilitator dan Guru BK', level: 2 },
    { id: 'bab3_2', label: '3.2 Mengenal Beranda dan Pengaturan Tema', level: 2 },
    { id: 'bab4', label: 'Bab IV. Menjalankan Mode Kelas 90 Menit dan Proyektor 16:9', level: 1 },
    { id: 'bab4_1', label: '4.1 Alur 6 Tahap Pertemuan di Kelas', level: 2 },
    { id: 'bab4_2', label: '4.2 Menampilkan Layar Proyektor 16:9 yang Aman', level: 2 },
    { id: 'bab5', label: 'Bab V. Moderasi Forum dan Penanganan Eskalasi Guru BK', level: 1 },
    { id: 'bab5_1', label: '5.1 Menjaga Diskusi Kelas Tetap Aman dan Positif', level: 2 },
    { id: 'bab5_2', label: '5.2 Menindaklanjuti Permintaan Bantuan Rahasia (L15)', level: 2 },
    { id: 'bab6', label: 'Bab VI. Pertanyaan yang Sering Diajukan (FAQ)', level: 1 },
  ]

  const daftarGambar = [
    { id: 'g1_1', label: 'Gambar 1.1. Halaman Utama SAHAJA di Layar Ponsel' },
    { id: 'g2_1', label: 'Gambar 2.1. Form Izin Orang Tua (Kiri) dan Pendaftaran 1 Pintu Siswa (Kanan)' },
    { id: 'g2_2', label: 'Gambar 2.2. Tampilan Sertifikat Digital Resmi SAHAJA pada Layar Ponsel' },
    { id: 'g3_1', label: 'Gambar 3.1. Halaman Masuk dan Beranda SAHAJA Panel (Web Desktop)' },
    { id: 'g4_1', label: 'Gambar 4.1. Kendali Sesi Mode Kelas 90 Menit dan Daftar Hadir' },
    { id: 'g4_2', label: 'Gambar 4.2. Tampilan Layar Proyektor 16:9 Fullscreen untuk Ruang Kelas' },
    { id: 'g5_1', label: 'Gambar 5.1. Halaman Moderasi Antrean Kiriman Forum Siswa' },
    { id: 'g5_2', label: 'Gambar 5.2. Halaman Eskalasi Guru BK untuk Permintaan Bantuan Rahasia (L15)' },
  ]

  const daftarTabel = [
    { id: 't1_1', label: 'Tabel 1.1. Ringkasan 8 Sesi Edukasi Kesehatan Remaja SAHAJA' },
    { id: 't4_1', label: 'Tabel 4.1. Pembagian Waktu 6 Tahap dalam Satu Sesi Kelas (90 Menit)' },
    { id: 't5_1', label: 'Tabel 5.1. Panduan Cepat Tindak Lanjut Moderasi Forum dan Eskalasi L15' },
  ]

  const buatHtml = (hal) => {
    const h = (id) => (hal[id] ? String(hal[id]) : '...')
    return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Panduan Pendamping Kelas, Guru BK, dan Orang Tua SAHAJA</title>
  <style>${cssDasar('A4')}</style>
</head>
<body>

  <!-- COVER -->
  ${buatCoverHtml({
    tema: 'pendamping',
    labelBuku: 'BUKU PANDUAN 2 · PENDAMPING KELAS, GURU BK, DAN ORANG TUA',
    judul: 'Panduan Penggunaan Aplikasi SAHAJA untuk Guru dan Orang Tua',
    subjudul:
      'Petunjuk praktis pengisian izin orang tua, pendampingan belajar 8 sesi di kelas menggunakan Layar Proyektor 16:9, moderasi diskusi siswa, serta penanganan layanan bantuan Guru BK.',
    metaBaris: [
      { k: 'Sasaran', v: 'Fasilitator Kelas, Guru BK, dan Orang Tua atau Wali Siswa' },
      { k: 'Halaman Utama', v: 'https://appsahaja.my.id/' },
      { k: 'Panel Guru', v: 'https://appsahaja.my.id/pendamping/' },
      { k: 'Edisi', v: 'Versi 2.2 (Desember 2026)' },
    ],
    kakiBaris: [
      'Program Edukasi Kesehatan Remaja SMP SAHAJA (Sahabat Remaja Jaga Diri)',
      'Aman, Bebas Iklan, dan Melindungi Privasi Siswa · Fakultas Kedokteran UNNES',
    ],
    aset: asetCover,
  })}

  <!-- KATA PENGANTAR -->
  <section class="halaman-baru">
    ${penanda('pengantar')}
    <p class="label-bab">Bagian Awal</p>
    <h1>Kata Pengantar</h1>
    <p>
      Selamat datang di buku panduan aplikasi SAHAJA (Sahabat Remaja Jaga Diri). Buku ini disusun khusus untuk membantu Bapak dan Ibu orang tua, wali siswa, fasilitator kelas, serta guru Bimbingan dan Konseling (BK) dalam mendampingi siswa SMP selama mengikuti program edukasi kesehatan remaja selama 8 minggu.
    </p>
    <p>
      Bahasa di dalam panduan ini dibuat sederhana dan langsung pada langkah praktis. Bagi orang tua, Bab I dan Bab II sudah cukup untuk memahami cara memberikan persetujuan digital serta mendampingi anak saat mendaftar. Bagi fasilitator dan guru BK, Bab III sampai Bab V menjelaskan langkah menjalankan sesi kelas 90 menit, menampilkan proyektor 16:9, menjaga keamanan forum diskusi, dan merespons permintaan bantuan siswa.
    </p>
    <p>
      Semoga panduan ini memudahkan kerja sama antara sekolah dan keluarga dalam membekali remaja dengan pengetahuan yang benar dan sikap menjaga diri yang sehat.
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

  <!-- DAFTAR GAMBAR DAN TABEL -->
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
    <h1>Mengenal Program Edukasi SAHAJA</h1>

    ${penanda('bab1_1')}
    <h2>1.1 Tujuan dan Cara Kerja SAHAJA</h2>
    <p>
      SAHAJA (Sahabat Remaja Jaga Diri) adalah aplikasi web edukasi kesehatan remaja yang dirancang khusus untuk siswa SMP. Aplikasi ini dapat dibuka langsung lewat peramban HP (Chrome atau Safari) di alamat <code>https://appsahaja.my.id/</code> tanpa harus mengunduh berkas besar. Tampilan awal SAHAJA di ponsel ditunjukkan pada Gambar 1.1.
    </p>

    <div class="figur figur-mobile">
      ${penanda('g1_1')}
      <img src="${img.landing}" alt="Halaman Utama SAHAJA Mobile" />
      <p class="caption-gambar"><strong>Gambar 1.1.</strong> Halaman Utama SAHAJA di Layar Ponsel</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-merah">1</span> <strong>Tombol Aktivasi atau Masuk Siswa:</strong> dipakai siswa untuk mendaftar akun baru (didampingi orang tua) atau masuk memakai nama samaran dan PIN.<br/>
        <span class="badge-num b-oranye">2</span> <strong>Tombol Izin Orang Tua:</strong> dipakai orang tua yang ingin mengisi formulir persetujuan keikutsertaan (L02) secara terpisah.
      </div>
    </div>

    <p>
      Program belajar terdiri atas 8 sesi yang dilaksanakan satu kali per minggu. Materi disampaikan lewat cerita bergambar ringan, kartu Fakta atau Mitos, latihan menolak ajakan berisiko, dan kuis singkat bersama maskot Saja dan Haja. Ringkasan 8 sesi dapat dilihat pada Tabel 1.1.
    </p>

    <div class="tabel-wrap">
      ${penanda('t1_1')}
      <p class="caption-tabel">Tabel 1.1. Ringkasan 8 Sesi Edukasi Kesehatan Remaja SAHAJA</p>
      <table>
        <thead>
          <tr>
            <th style="width:12%;">Sesi</th>
            <th style="width:38%;">Tema Utama</th>
            <th style="width:50%;">Fokus Pembelajaran Siswa</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Sesi 1</td><td>Kenali Dirimu dan Batas Sehat</td><td>Memahami perubahan masa remaja dan hak menjaga batas tubuh.</td></tr>
          <tr><td>Sesi 2</td><td>Apa Itu IMS?</td><td>Mengenal pengertian Infeksi Menular Seksual dengan bahasa yang benar.</td></tr>
          <tr><td>Sesi 3</td><td>Bagaimana IMS Menular</td><td>Meluruskan mitos penularan dan memahami cara pencegahan dasar.</td></tr>
          <tr><td>Sesi 4</td><td>Tanda, Gejala, dan Periksa Dini</td><td>Memahami mengapa gejala sering tidak tampak dan pentingnya periksa ke tenaga kesehatan.</td></tr>
          <tr><td>Sesi 5</td><td>Tekanan Teman dan Media Sosial</td><td>Mengenali ajakan berisiko di lingkungan pergaulan maupun gawai.</td></tr>
          <tr><td>Sesi 6</td><td>Berani Berkata Tidak (Asertif)</td><td>Melatih kalimat penolakan yang sopan, tegas, dan tetap menjaga pertemanan.</td></tr>
          <tr><td>Sesi 7</td><td>Keputusan Sehat untuk Masa Depan</td><td>Merancang kebiasaan sehat dan mencari informasi dari sumber tepercaya.</td></tr>
          <tr><td>Sesi 8</td><td>Mencari Bantuan dan Rencana Diri</td><td>Mengenal kanal bantuan aman (orang tua, guru BK, puskesmas) dan komitmen diri.</td></tr>
        </tbody>
      </table>
    </div>

    ${penanda('bab1_2')}
    <h2>1.2 Keamanan dan Perlindungan Privasi Anak</h2>
    <p>
      SAHAJA dibangun tanpa iklan, tanpa pelacak pihak ketiga, dan tanpa fitur pesan pribadi antar siswa. Selama belajar dan berdiskusi di forum, siswa memakai nama samaran (contoh: <code>Bintang27</code>) serta pilihan 6 karakter avatar yang telah disediakan. Setiap kiriman siswa di forum kelas harus disetujui terlebih dahulu oleh guru pendamping sebelum tampil.
    </p>
  </section>

  <!-- BAB II -->
  <section class="halaman-baru">
    ${penanda('bab2')}
    <p class="label-bab">Bab II</p>
    <h1>Panduan untuk Orang Tua dan Wali Siswa</h1>

    ${penanda('bab2_1')}
    <h2>2.1 Cara Mengisi Persetujuan Orang Tua (L02)</h2>
    <p>
      Keikutsertaan siswa bersifat sukarela dan memerlukan persetujuan orang tua atau wali. Orang tua dapat memilih cara yang paling mudah: (1) mengisi langsung di halaman <strong>Izin Orang Tua</strong> (Gambar 2.1 kiri), atau (2) langsung mendampingi anak mendaftar lewat pintu <strong>Daftar Baru</strong> di aplikasi siswa (Gambar 2.1 kanan).
    </p>

    <div class="figur">
      ${penanda('g2_1')}
      <div class="figur-mobile-row">
        <div class="figur-mobile-col figur-mobile-duo">
          <img src="${img.izin}" alt="Form Izin Orang Tua" />
        </div>
        <div class="figur-mobile-col figur-mobile-duo">
          <img src="${img.daftar}" alt="Pendaftaran 1 Pintu Siswa" />
        </div>
      </div>
      <p class="caption-gambar"><strong>Gambar 2.1.</strong> Form Izin Orang Tua (Kiri) dan Pendaftaran 1 Pintu Siswa (Kanan)</p>
      <div class="legenda-anotasi">
        <strong>Cara A (Form Izin Orang Tua):</strong> Isi nama lengkap orang tua dan nama anak <span class="badge-num b-merah">1</span>, masukkan alamat email orang tua untuk menerima salinan bukti <span class="badge-num b-oranye">2</span>, lalu centang kotak persetujuan dan kirim formulir <span class="badge-num b-biru">3</span>. Layar akan menampilkan <strong>Kode Aktivasi 6 Karakter</strong> untuk diberikan kepada anak.<br/>
        <strong>Cara B (Pendaftaran 1 Pintu Bersama Anak):</strong> Buka <em>Daftar Baru</em> <span class="badge-num b-merah">1</span>, baca ringkasan persetujuan, isi nama orang tua <span class="badge-num b-biru">3</span> dan centang persetujuan, lalu lanjutkan membuat nama samaran dan PIN 4 angka. Untuk masuk kembali di lain hari, siswa cukup memilih tab <em>Masuk PIN</em> <span class="badge-num b-oranye">2</span>.
      </div>
    </div>

    ${penanda('bab2_2')}
    <h2>2.2 Pendaftaran 1 Pintu Bersama Anak dan Sertifikat</h2>
    <p>
      Setelah orang tua mencentang persetujuan pada pendaftaran 1 pintu, salinan bukti persetujuan otomatis dikirim ke alamat email orang tua. Saat anak menyelesaikan seluruh rangkaian 8 sesi, aplikasi menyediakan <strong>Sertifikat Digital Resmi SAHAJA</strong> yang dapat dilihat, diverifikasi lewat <em>QR code</em>, dan diunduh dalam format PDF A4 mendatar (Gambar 2.2).
    </p>

    <div class="figur figur-mobile">
      ${penanda('g2_2')}
      <img src="${img.sertifikat}" alt="Sertifikat Digital Resmi SAHAJA" />
      <p class="caption-gambar"><strong>Gambar 2.2.</strong> Tampilan Sertifikat Digital Resmi SAHAJA pada Layar Ponsel</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-merah">1</span> <strong>Tombol Unduh PDF atau Cetak Sertifikat:</strong> ketuk untuk menyimpan sertifikat berukuran A4 penuh yang siap dicetak.<br/>
        <span class="badge-num b-oranye">2</span> <strong>Lembar Sertifikat Resmi:</strong> menampilkan nama peserta, 4 logo lembaga pendukung, tanda tangan inisiator program, serta kode QR verifikasi keaslian.
      </div>
    </div>
  </section>

  <!-- BAB III -->
  <section class="halaman-baru">
    ${penanda('bab3')}
    <p class="label-bab">Bab III</p>
    <h1>Panduan Masuk SAHAJA Panel untuk Guru</h1>

    ${penanda('bab3_1')}
    <h2>3.1 Masuk Akun Fasilitator dan Guru BK</h2>
    <p>
      Fasilitator dan Guru BK mengakses SAHAJA Panel melalui peramban laptop pada alamat <code>https://appsahaja.my.id/pendamping/akun</code>. Gunakan alamat email dan kata sandi yang telah diberikan oleh koordinator program (Gambar 3.1 kiri). Apabila lupa kata sandi, klik tautan <em>Lupa Kata Sandi</em> untuk menerima tautan pemulihan melalui email.
    </p>

    <div class="figur figur-web">
      ${penanda('g3_1')}
      <img src="${img.beranda}" alt="Beranda SAHAJA Panel untuk Guru" />
      <p class="caption-gambar"><strong>Gambar 3.1.</strong> Beranda SAHAJA Panel untuk Fasilitator dan Guru BK (Web Desktop)</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-biru">1</span> <strong>Menu Kelompok Pendampingan:</strong> gunakan menu <em>Sesi dan Panduan</em>, <em>Kelasku</em>, <em>Moderasi</em>, <em>Eskalasi</em>, dan <em>Logbook</em> untuk kegiatan harian di sekolah.<br/>
        <span class="badge-num b-oranye">2</span> <strong>Ikon Pengaturan Atas:</strong> klik ikon bulan/matahari untuk berpindah ke mode gelap agar mata tidak lelah, ikon tanda tanya untuk membuka bantuan, atau lingkaran profil di kanan atas untuk mengganti kata sandi.<br/>
        <span class="badge-num b-merah">3</span> <strong>Pintasan Pendampingan:</strong> tombol cepat menuju Kendali Mode Kelas, antrean Moderasi, dan daftar Eskalasi L15.
      </div>
    </div>

    ${penanda('bab3_2')}
    <h2>3.2 Mengenal Beranda dan Pengaturan Tema</h2>
    <p>
      Pada halaman Beranda (Gambar 3.1), guru langsung dapat melihat sesi yang sedang berjalan pada minggu tersebut, jumlah kiriman forum siswa yang menunggu persetujuan moderasi, serta apakah ada permintaan bicara rahasia dari siswa pada menu Eskalasi L15.
    </p>
  </section>

  <!-- BAB IV -->
  <section class="halaman-baru">
    ${penanda('bab4')}
    <p class="label-bab">Bab IV</p>
    <h1>Menjalankan Mode Kelas 90 Menit dan Proyektor 16:9</h1>

    ${penanda('bab4_1')}
    <h2>4.1 Alur 6 Tahap Pertemuan di Kelas</h2>
    <p>
      Setiap pertemuan tatap muka berdurasi sekitar 90 menit dan dipandu secara terstruktur melalui menu <strong>Sesi dan Panduan</strong> (Gambar 4.1). Pembagian waktu 6 tahap pada setiap sesi diringkas pada Tabel 4.1.
    </p>

    <div class="figur figur-web">
      ${penanda('g4_1')}
      <img src="${img.sesi}" alt="Kendali Sesi Mode Kelas 90 Menit" />
      <p class="caption-gambar"><strong>Gambar 4.1.</strong> Kendali Sesi Mode Kelas 90 Menit dan Daftar Hadir</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-merah">1</span> <strong>Tombol Tampilkan Layar Proyektor 16:9:</strong> membuka layar penuh khusus LCD kelas.<br/>
        <span class="badge-num b-oranye">2</span> <strong>Daftar 6 Tahap Sesi:</strong> klik setiap tahap secara berurutan agar panduan kelas berjalan tertib sesuai alokasi waktu.<br/>
        <span class="badge-num b-biru">3</span> <strong>Ringkasan Kehadiran:</strong> memantau siswa yang bergabung lewat kode kelas di aplikasi maupun siswa yang dicatat hadir secara manual (tanpa HP).
      </div>
    </div>

    <div class="tabel-wrap">
      ${penanda('t4_1')}
      <p class="caption-tabel">Tabel 4.1. Pembagian Waktu 6 Tahap dalam Satu Sesi Kelas (90 Menit)</p>
      <table>
        <thead>
          <tr>
            <th style="width:12%;">Tahap</th>
            <th style="width:24%;">Nama Tahap</th>
            <th style="width:16%;">Durasi</th>
            <th style="width:48%;">Kegiatan Utama di Kelas</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>1</td><td>Buka</td><td>10 menit</td><td>Menyapa siswa, cek perasaan hari ini, dan mengulas singkat materi minggu lalu.</td></tr>
          <tr><td>2</td><td>Pahami</td><td>25 menit</td><td>Membaca cerita bergambar dan penjelasan inti bersama melalui layar proyektor atau HP.</td></tr>
          <tr><td>3</td><td>Latih</td><td>25 menit</td><td>Bermain kartu Fakta atau Mitos dan latihan respons asertif menghadapi tekanan teman.</td></tr>
          <tr><td>4</td><td>Bahas</td><td>15 menit</td><td>Diskusi pemantik kelas secara santai dengan menjaga suasana saling menghargai.</td></tr>
          <tr><td>5</td><td>Cek dan Renung</td><td>10 menit</td><td>Mengerjakan kuis singkat 5 soal tanpa takut salah dan menulis refleksi singkat.</td></tr>
          <tr><td>6</td><td>Bawa Pulang</td><td>5 menit</td><td>Menyimpulkan poin penting dan memperkenalkan kartu obrolan keluarga untuk di rumah.</td></tr>
        </tbody>
      </table>
    </div>

    ${penanda('bab4_2')}
    <h2>4.2 Menampilkan Layar Proyektor 16:9 yang Aman</h2>
    <p>
      Saat laptop guru terhubung ke proyektor kelas, klik tombol <strong>Tampilkan Layar Proyektor 16:9</strong> (nomor 1 pada Gambar 4.1). Sistem akan membuka tampilan gelap berasio 16:9 layar penuh seperti pada Gambar 4.2. Layar proyektor dirancang khusus untuk konsumsi ruang kelas: huruf berukuran besar agar terbaca dari bangku belakang, menampilkan kode gabung 4 angka, dan <strong>tidak pernah</strong> menampilkan nama asli maupun jawaban pribadi siswa.
    </p>

    <div class="figur figur-web">
      ${penanda('g4_2')}
      <img src="${img.proyektor}" alt="Tampilan Layar Proyektor 16:9 Fullscreen" />
      <p class="caption-gambar"><strong>Gambar 4.2.</strong> Tampilan Layar Proyektor 16:9 Fullscreen untuk Ruang Kelas</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-merah">1</span> <strong>Tombol Tutup Proyektor:</strong> klik (atau tekan tombol <code>Esc</code> pada papan ketik) untuk kembali ke panel kendali guru.<br/>
        <span class="badge-num b-oranye">2</span> <strong>Navigasi Tahap Berikutnya:</strong> memindahkan tampilan layar proyektor dari satu tahap sesi ke tahap berikutnya secara mulus.
      </div>
    </div>
  </section>

  <!-- BAB V -->
  <section class="halaman-baru">
    ${penanda('bab5')}
    <p class="label-bab">Bab V</p>
    <h1>Moderasi Forum dan Penanganan Eskalasi Guru BK</h1>

    ${penanda('bab5_1')}
    <h2>5.1 Menjaga Diskusi Kelas Tetap Aman dan Positif</h2>
    <p>
      Setiap pendapat yang dikirim siswa melalui menu Forum di HP tidak langsung muncul ke publik, melainkan masuk terlebih dahulu ke menu <strong>Moderasi</strong> (Gambar 5.1). Guru memeriksa apakah kiriman tersebut bebas dari ejekan, nomor telepon pribadi, atau nama asli, lalu memilih setujui atau tolak.
    </p>

    <div class="figur figur-web">
      ${penanda('g5_1')}
      <img src="${img.moderasi}" alt="Halaman Moderasi Forum Siswa" />
      <p class="caption-gambar"><strong>Gambar 5.1.</strong> Halaman Moderasi Antrean Kiriman Forum Siswa</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-biru">1</span> <strong>Daftar Antrean Kiriman:</strong> menampilkan teks kiriman dengan nama samaran siswa agar penilaian tetap objektif.<br/>
        <span class="badge-num b-merah">2</span> <strong>Tombol Setujui atau Tolak:</strong> klik <em>Setujui</em> agar kiriman tampil di forum kelas, atau <em>Tolak</em> apabila memuat data pribadi atau bahasa yang tidak pantas.
      </div>
    </div>

    ${penanda('bab5_2')}
    <h2>5.2 Menindaklanjuti Permintaan Bantuan Rahasia (L15)</h2>
    <p>
      Apabila seorang siswa merasa cemas, mengalami tekanan, atau membutuhkan ruang bicara aman, siswa dapat menekan tombol <em>Bantuan</em> di aplikasinya. Permintaan tersebut akan masuk ke menu <strong>Eskalasi</strong> khusus Guru BK (Gambar 5.2) untuk segera ditindaklanjuti sesuai protokol keamanan L15. Panduan ringkas penanganan disajikan pada Tabel 5.1.
    </p>

    <div class="figur figur-web">
      ${penanda('g5_2')}
      <img src="${img.eskalasi}" alt="Halaman Eskalasi Guru BK L15" />
      <p class="caption-gambar"><strong>Gambar 5.2.</strong> Halaman Eskalasi Guru BK untuk Permintaan Bantuan Rahasia (L15)</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-biru">1</span> <strong>Daftar Tiket Eskalasi:</strong> menampilkan permintaan bantuan aktif beserta waktu masuk dan tingkat prioritasnya.<br/>
        <span class="badge-num b-merah">2</span> <strong>Panel Status dan Tindak Lanjut:</strong> digunakan Guru BK untuk mencatat jadwal konseling tatap muka, koordinasi orang tua bila diperlukan, serta menandai status penanganan selesai.
      </div>
    </div>

    <div class="tabel-wrap">
      ${penanda('t5_1')}
      <p class="caption-tabel">Tabel 5.1. Panduan Cepat Tindak Lanjut Moderasi Forum dan Eskalasi L15</p>
      <table>
        <thead>
          <tr>
            <th style="width:26%;">Situasi</th>
            <th style="width:74%;">Langkah yang Disarankan</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Kiriman forum memuat nama asli atau nomor HP</td>
            <td>Tolak kiriman pada menu Moderasi (Lihat Gambar 5.1) dan ingatkan kelas secara umum agar selalu menjaga privasi di forum.</td>
          </tr>
          <tr>
            <td>Siswa mengirim permintaan bicara biasa</td>
            <td>Guru BK menjadwalkan sesi konseling singkat di ruang BK secara tertutup dan memperbarui status tiket pada menu Eskalasi (Lihat Gambar 5.2).</td>
          </tr>
          <tr>
            <td>Indikasi risiko keselamatan atau keluhan medis</td>
            <td>Segera hubungi orang tua sesuai protokol L15 dan arahkan rujukan ke layanan kesehatan (Puskesmas atau fasilitas kesehatan terdekat).</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- BAB VI: FAQ -->
  <section class="halaman-baru">
    ${penanda('bab6')}
    <p class="label-bab">Bab VI</p>
    <h1>Pertanyaan yang Sering Diajukan (FAQ)</h1>

    <div class="faq-item">
      <p class="faq-q">1. (Orang Tua) Apakah aplikasi SAHAJA aman dan bebas iklan untuk anak SMP?</p>
      <p class="faq-a">Ya. SAHAJA tidak menampilkan iklan, tidak memiliki tautan ke situs luar yang tidak relevan, dan seluruh aktivitas anak memakai nama samaran serta avatar pilihan.</p>
    </div>

    <div class="faq-item">
      <p class="faq-q">2. (Orang Tua) Apakah anak wajib memasang foto wajah asli di profil?</p>
      <p class="faq-a">Tidak wajib. SAHAJA sudah menyediakan 6 pilihan avatar karakter remaja dan hewan lucu. Pengambilan foto dari galeri HP bersifat opsional sepenuhnya atas kesadaran anak dan izin orang tua.</p>
    </div>

    <div class="faq-item">
      <p class="faq-q">3. (Orang Tua) Apakah keikutsertaan memengaruhi nilai rapor sekolah?</p>
      <p class="faq-a">Tidak. Keikutsertaan bersifat sukarela untuk membekali kesehatan remaja dan tidak memengaruhi nilai mata pelajaran apa pun di rapor.</p>
    </div>

    <div class="faq-item">
      <p class="faq-q">4. (Guru) Bagaimana jika sinyal internet di kelas lambat atau ada siswa tidak membawa HP?</p>
      <p class="faq-a">Guru cukup menampilkan materi melalui <em>Layar Proyektor 16:9</em> (Lihat Gambar 4.2) dari laptop guru. Siswa yang tidak membawa HP tetap mengikuti seluruh diskusi dan dicatat kehadirannya sebagai <em>Manual (tanpa HP)</em> pada menu Sesi dan Panduan (Lihat Gambar 4.1).</p>
    </div>

    <div class="faq-item">
      <p class="faq-q">5. (Guru) Bagaimana jika siswa lupa PIN 4 angka untuk masuk ke aplikasinya?</p>
      <p class="faq-a">Guru dapat menghubungi koordinator atau peneliti untuk mengatur ulang PIN siswa melalui SAHAJA Panel tanpa menghapus progres belajar yang sudah dicapai siswa.</p>
    </div>
  </section>

</body>
</html>`
  }

  return cetakPdfDuaPass({
    namaFile: '02-Panduan-Pendamping-Kelas-Guru-BK-dan-Orang-Tua-SAHAJA-A4.pdf',
    judulHeader: 'Panduan Pendamping Kelas, Guru BK, dan Orang Tua SAHAJA',
    ukuran: 'A4',
    buatHtml,
  })
}

if (import.meta.url === `file://${process.argv[1]}`) {
  bangunBukuPendampingOrtu().catch((e) => {
    console.error(e)
    process.exit(1)
  })
}
