import { buatCoverHtml, cetakPdfDuaPass, cssDasar, gambarDataUri, muatAsetCover, penanda } from './render-pdf.mjs'

export async function bangunBukuSiswa() {
  const asetCover = await muatAsetCover()
  const img = {
    landing: await gambarDataUri('01-landing-mobile.png'),
    daftar: await gambarDataUri('03-siswa-daftar-eula-mobile.png'),
    berandaTerang: await gambarDataUri('04-siswa-beranda-terang-mobile.png'),
    berandaGelap: await gambarDataUri('05-siswa-beranda-gelap-mobile.png'),
    belajar: await gambarDataUri('06-siswa-belajar-peta-mobile.png'),
    sesi: await gambarDataUri('07-siswa-detail-sesi-mobile.png'),
    forum: await gambarDataUri('08-siswa-forum-mobile.png'),
    bantuan: await gambarDataUri('09-siswa-bantuan-mobile.png'),
    akun: await gambarDataUri('10-siswa-akun-avatar-mobile.png'),
    kuesioner: await gambarDataUri('11-siswa-kuesioner-mobile.png'),
    sertifikat: await gambarDataUri('12-sertifikat-mobile.png'),
  }

  const daftarIsi = [
    { id: 'bag1', label: '1. Kenalan dan Cara Daftar', level: 1 },
    { id: 'bag2', label: '2. Jelajah Beranda dan Mode Gelap', level: 1 },
    { id: 'bag3', label: '3. Cara Belajar 8 Sesi Seru', level: 1 },
    { id: 'bag4', label: '4. Forum Aman dan Tombol Bantuan', level: 1 },
    { id: 'bag5', label: '5. Ganti Avatar, Kuesioner, dan Sertifikat', level: 1 },
    { id: 'bag6', label: '6. Tanya Jawab Cepat (FAQ Siswa)', level: 1 },
  ]

  const daftarGambar = [
    { id: 'gs1', label: 'Gambar 1. Halaman Depan dan Cara Daftar Bareng Orang Tua' },
    { id: 'gs2', label: 'Gambar 2. Beranda Mode Terang dan Mode Gelap Anti-Silau' },
    { id: 'gs3', label: 'Gambar 3. Peta 8 Sesi Belajar dan Isi Sesi Interaktif' },
    { id: 'gs4', label: 'Gambar 4. Forum Diskusi Aman dan Halaman Bantuan Guru BK' },
    { id: 'gs5', label: 'Gambar 5. Pilih 6 Avatar Keren dan Isi Kuesioner Singkat' },
    { id: 'gs6', label: 'Gambar 6. Sertifikat Digital Resmi SAHAJA Siap Unduh' },
  ]

  const buatHtml = (hal) => {
    const h = (id) => (hal[id] ? String(hal[id]) : '...')
    return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Panduan Cepat Bergambar Siswa SAHAJA</title>
  <style>${cssDasar('A5')}</style>
</head>
<body>

  <!-- COVER A5 -->
  ${buatCoverHtml({
    tema: 'siswa',
    labelBuku: 'BUKU SAKU BERGAMBAR · KHUSUS SISWA SMP',
    judul: 'Panduan Cepat Pakai Aplikasi SAHAJA',
    subjudul:
      'Cukup lihat gambar, ikuti angka penunjuknya, dan langsung belajar seru bareng Saja dan Haja. Aman, bebas iklan, dan tetap jaga privasimu.',
    metaBaris: [
      { k: 'Buka di HP', v: 'https://appsahaja.my.id/siswa/' },
      { k: 'Format', v: 'Buku Saku A5 (Ringkas dan Bergambar)' },
      { k: 'Edisi', v: 'Desember 2026' },
    ],
    kakiBaris: [
      'SAHAJA · Sahabat Remaja Jaga Diri',
      'Teman Belajar Kesehatan Remaja SMP · Fakultas Kedokteran UNNES',
    ],
    aset: asetCover,
  })}

  <!-- DAFTAR ISI & DAFTAR GAMBAR (RINGKAS 1 HALAMAN) -->
  <section class="halaman-baru">
    <p class="label-bab">Peta Isi Buku</p>
    <h1>Daftar Isi</h1>
    <ul class="daftar-list">
      ${daftarIsi
        .map(
          (item) => `<li class="daftar-item level-1">
        <span>${item.label}</span>
        <span class="daftar-dots"></span>
        <span class="daftar-hal">${h(item.id)}</span>
      </li>`
        )
        .join('')}
    </ul>

    <h2 style="margin-top:16px;">Daftar Gambar</h2>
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

    <div class="kotak-info" style="margin-top:14px;">
      <strong>Tips Cepat:</strong> Kamu tidak perlu menghafal banyak tulisan. Cukup cocokkan <strong>lingkaran angka berwarna</strong> pada gambar dengan keterangan singkat di bawahnya.
    </div>
  </section>

  <!-- BAGIAN 1 -->
  <section class="halaman-baru">
    ${penanda('bag1')}
    <p class="label-bab">Langkah 1</p>
    <h1>Kenalan dan Cara Daftar</h1>
    <p>
      Buka <code>appsahaja.my.id</code> di Chrome atau Safari HP kamu. Minta ayah, ibu, atau wali menemani sebentar saat pertama kali mendaftar.
    </p>

    <div class="figur">
      ${penanda('gs1')}
      <div class="grid-visual-siswa">
        <img src="${img.landing}" alt="Halaman Depan SAHAJA" />
        <img src="${img.daftar}" alt="Daftar Baru SAHAJA" />
      </div>
      <p class="caption-gambar"><strong>Gambar 1.</strong> Halaman Depan (Kiri) dan Pendaftaran Bareng Orang Tua (Kanan)</p>
      <div class="legenda-anotasi">
        <strong>Gambar Kiri:</strong> Ketuk <span class="badge-num b-merah">1</span> <strong>Aktivasi atau Masuk Siswa</strong> untuk mulai.<br/>
        <strong>Gambar Kanan:</strong> Pilih <span class="badge-num b-merah">1</span> <strong>Daftar Baru</strong>, isi nama orang tua di kotak <span class="badge-num b-biru">3</span> lalu centang persetujuan. Buat <strong>Nama Samaran</strong> (jangan nama asli) dan <strong>PIN 4 angka</strong>. Kalau sudah punya akun, ketuk <span class="badge-num b-oranye">2</span> <strong>Masuk PIN</strong>.
      </div>
    </div>
  </section>

  <!-- BAGIAN 2 -->
  <section class="halaman-baru">
    ${penanda('bag2')}
    <p class="label-bab">Langkah 2</p>
    <h1>Jelajah Beranda dan Mode Gelap</h1>
    <p>
      Setelah masuk, kamu langsung tiba di <strong>Beranda</strong>. Suka tampilan gelap biar mata tidak silau saat malam? Tinggal ketuk ikon bulan di atas.
    </p>

    <div class="figur">
      ${penanda('gs2')}
      <div class="grid-visual-siswa">
        <img src="${img.berandaTerang}" alt="Beranda Mode Terang" />
        <img src="${img.berandaGelap}" alt="Beranda Mode Gelap" />
      </div>
      <p class="caption-gambar"><strong>Gambar 2.</strong> Beranda Mode Terang (Kiri) dan Mode Gelap Anti-Silau (Kanan)</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-oranye">1</span> <strong>Ikon Bulan/Matahari:</strong> ubah Mode Terang atau Mode Gelap kapan saja.<br/>
        <span class="badge-num b-merah">2</span> <strong>Kartu Sesi Aktif:</strong> ketuk <em>Mulai Sesi</em> untuk belajar mandiri, atau <em>Masukkan Kode Kelas</em> saat sedang belajar bareng guru.<br/>
        <span class="badge-num b-biru">3</span> <strong>Menu Bawah:</strong> pindah cepat antara <em>Beranda</em>, <em>Belajar</em>, <em>Forum</em>, dan <em>Akun</em>.
      </div>
    </div>
  </section>

  <!-- BAGIAN 3 -->
  <section class="halaman-baru">
    ${penanda('bag3')}
    <p class="label-bab">Langkah 3</p>
    <h1>Cara Belajar 8 Sesi Seru</h1>
    <p>
      Ketuk menu <strong>Belajar</strong> di bar bawah. Semua 8 sesi sudah terbuka rapi. Tiap sesi cuma sekitar 15 menit jika dibaca mandiri.
    </p>

    <div class="figur">
      ${penanda('gs3')}
      <div class="grid-visual-siswa">
        <img src="${img.belajar}" alt="Peta Belajar 8 Sesi" />
        <img src="${img.sesi}" alt="Detail Sesi Belajar" />
      </div>
      <p class="caption-gambar"><strong>Gambar 3.</strong> Peta 8 Sesi (Kiri) dan Halaman Belajar Sesi (Kanan)</p>
      <div class="legenda-anotasi">
        <strong>Gambar Kiri:</strong> Pilih sesi yang ingin dipelajari pada kartu <span class="badge-num b-merah">2</span> atau <span class="badge-num b-oranye">3</span>.<br/>
        <strong>Gambar Kanan:</strong> Ikuti urutan materi di area <span class="badge-num b-merah">2</span> (cerita singkat, kartu Fakta atau Mitos, lalu kuis ringan tanpa takut salah), lalu ketuk tombol <span class="badge-num b-oranye">3</span> <strong>Lanjut</strong> sampai selesai.
      </div>
    </div>
  </section>

  <!-- BAGIAN 4 -->
  <section class="halaman-baru">
    ${penanda('bag4')}
    <p class="label-bab">Langkah 4</p>
    <h1>Forum Aman dan Tombol Bantuan</h1>
    <p>
      Di menu <strong>Forum</strong>, kamu bisa bertukar pikiran dengan aman memakai nama samaran. Kalau sedang cemas atau butuh teman bicara yang aman, ketuk ikon pelampung <strong>Bantuan</strong> di kanan atas.
    </p>

    <div class="figur">
      ${penanda('gs4')}
      <div class="grid-visual-siswa">
        <img src="${img.forum}" alt="Forum Diskusi Aman" />
        <img src="${img.bantuan}" alt="Halaman Bantuan Guru BK" />
      </div>
      <p class="caption-gambar"><strong>Gambar 4.</strong> Forum Kelas Termoderasi (Kiri) dan Halaman Bantuan Guru BK (Kanan)</p>
      <div class="legenda-anotasi">
        <strong>Forum (Kiri):</strong> Tulis pendapatmu di <span class="badge-num b-merah">1</span> (jangan tulis nama asli atau nomor HP), lalu ketuk <span class="badge-num b-oranye">2</span> <strong>Kirim</strong>. Kiriman dicek guru dulu sebelum tampil di <span class="badge-num b-biru">3</span>.<br/>
        <strong>Bantuan (Kanan):</strong> Ketuk tombol <span class="badge-num b-merah">2</span> bila butuh bicara rahasia dengan Guru BK.
      </div>
    </div>
  </section>

  <!-- BAGIAN 5 -->
  <section class="halaman-baru">
    ${penanda('bag5')}
    <p class="label-bab">Langkah 5</p>
    <h1>Ganti Avatar, Kuesioner, dan Sertifikat</h1>
    <p>
      Buka menu <strong>Akun</strong> di pojok kanan bawah untuk memilih avatar keren, mengisi kuesioner singkat, atau mengambil sertifikatmu.
    </p>

    <div class="figur">
      ${penanda('gs5')}
      <div class="grid-visual-siswa">
        <img src="${img.akun}" alt="Menu Akun dan 6 Avatar" />
        <img src="${img.kuesioner}" alt="Halaman Kuesioner" />
      </div>
      <p class="caption-gambar"><strong>Gambar 5.</strong> Pilih Avatar di Menu Akun (Kiri) dan Kuesioner Singkat (Kanan)</p>
      <div class="legenda-anotasi">
        <span class="badge-num b-merah">2</span> <strong>Pilih 1 dari 6 Avatar:</strong> Haja, Saja, Remaja Cewek, Remaja Cowok, Penyu Pesisir, atau Kucing Musik.<br/>
        <span class="badge-num b-oranye">3</span> <strong>Foto Galeri (Opsional):</strong> tidak wajib; hanya kalau kamu ingin memakai fotomu sendiri.<br/>
        <span class="badge-num b-biru">1</span> <strong>Tombol Kuesioner:</strong> ketuk untuk menjawab kuesioner singkat saat awal dan akhir program.
      </div>
    </div>

    <div class="figur figur-mobile" style="margin-top:6px;">
      ${penanda('gs6')}
      <img src="${img.sertifikat}" alt="Sertifikat Digital SAHAJA" style="max-height:66mm;" />
      <p class="caption-gambar"><strong>Gambar 6.</strong> Sertifikat Digital Resmi SAHAJA</p>
      <div class="legenda-anotasi">
        Setelah menuntaskan sesi, buka halaman sertifikat dari menu Akun lalu ketuk <span class="badge-num b-merah">1</span> <strong>Unduh PDF atau Cetak Sertifikat</strong> untuk menyimpannya di HP kamu.
      </div>
    </div>
  </section>

  <!-- BAGIAN 6: FAQ SISWA -->
  <section class="halaman-baru">
    ${penanda('bag6')}
    <p class="label-bab">Tanya Jawab</p>
    <h1>FAQ Cepat untuk Siswa</h1>

    <div class="faq-item">
      <p class="faq-q">1. Apakah teman sekelas bisa tahu nama asliku di aplikasi?</p>
      <p class="faq-a">Tidak. Di aplikasi dan forum yang tampil hanyalah Nama Samaran dan Avatar pilihanmu.</p>
    </div>

    <div class="faq-item">
      <p class="faq-q">2. Apakah nilai kuis di SAHAJA masuk ke nilai rapor sekolah?</p>
      <p class="faq-a">Tidak sama sekali. Kuis di SAHAJA hanya untuk latihan seru biar kamu makin paham.</p>
    </div>

    <div class="faq-item">
      <p class="faq-q">3. Bagaimana kalau aku lupa PIN 4 angka?</p>
      <p class="faq-a">Tenang, tinggal bilang ke guru pendamping atau Guru BK. PIN kamu bisa diatur ulang tanpa menghapus progres belajarmu.</p>
    </div>

    <div class="faq-item">
      <p class="faq-q">4. Aku tidak punya HP sendiri atau kuota sedang habis, gimana?</p>
      <p class="faq-a">Saat di kelas, kamu tetap bisa ikut belajar bareng lewat layar proyektor guru. Di rumah, kamu bisa membuka SAHAJA lewat HP orang tua dengan <em>Masuk PIN</em> (Lihat Gambar 1 kanan).</p>
    </div>

    <div class="faq-item">
      <p class="faq-q">5. Apakah aku wajib unggah foto wajah di profil?</p>
      <p class="faq-a">Tidak wajib. Pilih saja salah satu dari 6 karakter avatar lucu yang sudah tersedia (Lihat Gambar 5 kiri).</p>
    </div>
  </section>

</body>
</html>`
  }

  return cetakPdfDuaPass({
    namaFile: '03-Panduan-Cepat-Bergambar-Siswa-SAHAJA-A5.pdf',
    judulHeader: 'Panduan Cepat Bergambar Siswa SAHAJA',
    ukuran: 'A5',
    buatHtml,
  })
}

if (import.meta.url === `file://${process.argv[1]}`) {
  bangunBukuSiswa().catch((e) => {
    console.error(e)
    process.exit(1)
  })
}
