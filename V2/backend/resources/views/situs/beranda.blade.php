<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>SAHAJA: Sahabat Remaja Jaga Diri</title>
  <meta name="description" content="Aplikasi edukasi kesehatan remaja dan pencegahan Infeksi Menular Seksual (IMS) berbasis web untuk siswa SMP di Eks-Karesidenan Pati." />
  <style>
    :root {
      --bg: #f4faf9;
      --surface: #ffffff;
      --primary: #0f766e;
      --primary-dark: #115e59;
      --primary-soft: #e6f6f4;
      --accent: #f59e0b;
      --accent-soft: #fef3c7;
      --cobalt: #1d4ed8;
      --cobalt-soft: #eff6ff;
      --text: #0f172a;
      --muted: #475569;
      --border: #dbe7e5;
      --radius: 18px;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
    }
    a { text-decoration: none; color: inherit; }
    .container { max-width: 1080px; margin: 0 auto; padding: 0 20px; }

    /* Header */
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      min-height: 66px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 800;
      font-size: 20px;
      color: var(--primary-dark);
      letter-spacing: -0.02em;
    }
    .brand-dot {
      width: 34px;
      height: 34px;
      border-radius: 11px;
      background: linear-gradient(135deg, #0f766e, #14b8a6);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 16px;
      font-weight: 800;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 18px;
      font-size: 14px;
      font-weight: 600;
      color: var(--muted);
    }
    .nav-links a:hover { color: var(--primary); }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 44px;
      padding: 10px 18px;
      border-radius: 12px;
      font-weight: 700;
      font-size: 14px;
      transition: transform 0.12s ease, background 0.15s ease;
    }
    .btn:active { transform: scale(0.98); }
    .btn-primary { background: var(--primary); color: #fff; }
    .btn-primary:hover { background: var(--primary-dark); }
    .btn-cobalt { background: var(--cobalt); color: #fff; }
    .btn-cobalt:hover { background: #1e40af; }
    .btn-amber { background: #d97706; color: #fff; }
    .btn-amber:hover { background: #b45309; }
    .btn-outline {
      background: #fff;
      color: var(--primary-dark);
      border: 1.5px solid var(--border);
    }
    .btn-outline:hover { background: var(--primary-soft); }

    /* Hero */
    .hero {
      padding: 40px 0 28px;
    }
    .hero-grid {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 28px;
      align-items: center;
    }
    .badge {
      display: inline-block;
      background: var(--primary-soft);
      color: var(--primary-dark);
      font-size: 12px;
      font-weight: 700;
      padding: 6px 12px;
      border-radius: 999px;
      margin-bottom: 14px;
    }
    .hero h1 {
      margin: 0 0 12px;
      font-size: clamp(28px, 4.2vw, 42px);
      line-height: 1.18;
      letter-spacing: -0.025em;
    }
    .hero p {
      margin: 0 0 22px;
      font-size: 16px;
      color: var(--muted);
    }
    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .hero-visual {
      position: relative;
      border-radius: 24px;
      overflow: hidden;
      background: linear-gradient(180deg, #ccfbf1 0%, #f0fdfa 100%);
      border: 1px solid var(--border);
      padding: 20px;
      box-shadow: 0 12px 30px rgba(15, 118, 110, 0.09);
    }
    .stage-bg {
      width: 100%;
      height: 160px;
      object-fit: cover;
      border-radius: 16px;
      display: block;
    }
    .mascot-row {
      display: flex;
      justify-content: center;
      gap: 16px;
      margin-top: -46px;
      position: relative;
      z-index: 2;
    }
    .mascot-card {
      background: #fff;
      border: 2px solid #fff;
      border-radius: 18px;
      padding: 8px;
      text-align: center;
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
      width: 126px;
    }
    .mascot-card img {
      width: 84px;
      height: 84px;
      border-radius: 14px;
      object-fit: cover;
      display: block;
      margin: 0 auto 6px;
    }
    .mascot-card strong { display: block; font-size: 14px; color: var(--text); }
    .mascot-card span { font-size: 12px; color: var(--muted); }

    /* Sections */
    section { padding: 28px 0; }
    .section-title {
      margin: 0 0 6px;
      font-size: 24px;
      letter-spacing: -0.02em;
    }
    .section-sub {
      margin: 0 0 20px;
      color: var(--muted);
      font-size: 15px;
    }

    /* Role Cards */
    .cards-3 {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
    }
    .role-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 22px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 16px;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
    }
    .role-tag {
      display: inline-block;
      font-size: 12px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 999px;
      margin-bottom: 10px;
    }
    .tag-parent { background: var(--accent-soft); color: #92400e; }
    .tag-student { background: var(--primary-soft); color: var(--primary-dark); }
    .tag-staff { background: var(--cobalt-soft); color: #1e40af; }
    .role-card h3 { margin: 0 0 8px; font-size: 19px; }
    .role-card p { margin: 0; font-size: 14px; color: var(--muted); }
    .role-actions { display: flex; flex-direction: column; gap: 8px; }

    /* Steps */
    .steps {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }
    .step-box {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 18px;
    }
    .step-num {
      width: 32px;
      height: 32px;
      border-radius: 10px;
      background: var(--primary-soft);
      color: var(--primary-dark);
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 10px;
    }
    .step-box h4 { margin: 0 0 6px; font-size: 16px; }
    .step-box p { margin: 0; font-size: 14px; color: var(--muted); }

    /* Sessions grid */
    .sessions-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
    }
    .session-pill {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 14px;
    }
    .session-pill small {
      display: block;
      font-weight: 700;
      color: var(--primary);
      font-size: 12px;
      margin-bottom: 4px;
    }
    .session-pill strong { font-size: 14px; display: block; line-height: 1.4; }

    /* Trust dan PWA box */
    .info-panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 24px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }
    .info-panel h3 { margin: 0 0 8px; font-size: 18px; }
    .info-panel ul { margin: 0; padding-left: 18px; color: var(--muted); font-size: 14px; }
    .info-panel li { margin-bottom: 6px; }

    /* Footer */
    footer {
      margin-top: 24px;
      padding: 28px 0 40px;
      background: #ffffff;
      border-top: 1px solid var(--border);
      font-size: 13px;
      color: var(--muted);
    }
    .footer-flex {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 16px;
      align-items: center;
    }
    .footer-links { display: flex; flex-wrap: wrap; gap: 16px; font-weight: 600; }
    .footer-links a:hover { color: var(--primary); }

    @media (max-width: 860px) {
      .hero-grid, .cards-3, .steps, .info-panel { grid-template-columns: 1fr; }
      .sessions-grid { grid-template-columns: repeat(2, 1fr); }
      .nav-links { display: none; }
    }
  </style>
</head>
<body>
  <header>
    <div class="container nav">
      <a href="/" class="brand">
        <span class="brand-dot">S</span>
        <span>SAHAJA</span>
      </a>
      <nav class="nav-links" aria-label="Navigasi utama">
        <a href="#peran">Pilih Peran</a>
        <a href="#cara-mulai">Cara Mulai</a>
        <a href="#sesi">8 Sesi Belajar</a>
        <a href="/privasi">Privasi</a>
      </nav>
      <a href="/pendamping/akun" class="btn btn-outline">Masuk Staf</a>
    </div>
  </header>

  <main class="container">
    <section class="hero">
      <div class="hero-grid">
        <div>
          <span class="badge">Edukasi Kesehatan Remaja SMP | Eks-Karesidenan Pati</span>
          <h1>SAHAJA: Sahabat Remaja Jaga Diri</h1>
          <p>
            Aplikasi edukasi kesehatan remaja dan pencegahan Infeksi Menular Seksual (IMS) berbasis web untuk siswa SMP. Dirancang ramah remaja bersama maskot Saja dan Haja, privat memakai nama samaran, tanpa iklan, dan tanpa pelacak pihak ketiga.
          </p>
          <div class="hero-actions">
            <a href="/izin-orangtua" class="btn btn-amber">Isi Izin Orang Tua (L02)</a>
            <a href="/siswa/aktivasi" class="btn btn-primary">Aktivasi Akun Siswa</a>
            <a href="/pendamping/akun" class="btn btn-cobalt">Dasbor Peneliti dan Guru</a>
          </div>
        </div>

        <div class="hero-visual">
          <img src="/aset/panggung-pesisir.png" alt="Ilustrasi pesisir cerah SAHAJA" class="stage-bg" />
          <div class="mascot-row">
            <div class="mascot-card">
              <img src="/aset/maskot-saja.png" alt="Maskot Saja" />
              <strong>Saja</strong>
              <span>Teman Belajar</span>
            </div>
            <div class="mascot-card">
              <img src="/aset/maskot-haja.png" alt="Maskot Haja" />
              <strong>Haja</strong>
              <span>Teman Refleksi</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="peran">
      <h2 class="section-title">Mulai Sesuai Peran Anda</h2>
      <p class="section-sub">Pilih pintu masuk di bawah ini agar langsung diarahkan ke halaman yang tepat.</p>

      <div class="cards-3">
        <article class="role-card">
          <div>
            <span class="role-tag tag-parent">Orang Tua atau Wali</span>
            <h3>Persetujuan Digital (L02)</h3>
            <p>
              Isi formulir izin orang tua secara online memakai email aktif. Setelah disetujui, sistem langsung menampilkan Kode Aktivasi 6 karakter anak serta bukti L02 yang dapat dicetak.
            </p>
          </div>
          <div class="role-actions">
            <a href="/izin-orangtua" class="btn btn-amber">Isi Izin Orang Tua Sekarang</a>
          </div>
        </article>

        <article class="role-card">
          <div>
            <span class="role-tag tag-student">Siswa SMP</span>
            <h3>Aplikasi Belajar SAHAJA</h3>
            <p>
              Masukkan Kode Aktivasi 6 karakter dari orang tua atau guru, buat Nama Samaran dan PIN 4 digit, lalu ikuti 8 sesi belajar interaktif, kuis, dan ruang tanya yang aman.
            </p>
          </div>
          <div class="role-actions">
            <a href="/siswa/aktivasi" class="btn btn-primary">Aktivasi atau Masuk dengan PIN</a>
            <a href="/siswa/" class="btn btn-outline">Buka Beranda Siswa</a>
          </div>
        </article>

        <article class="role-card">
          <div>
            <span class="role-tag tag-staff">Peneliti, Guru, dan Konselor</span>
            <h3>SAHAJA Pendamping</h3>
            <p>
              Dasbor khusus dr. Henky, fasilitator kelas, dan guru BK untuk memantau izin L02, mencetak bukti etik, memimpin sesi kelas, moderasi forum, serta analisis statistik dan ekspor Excel.
            </p>
          </div>
          <div class="role-actions">
            <a href="/pendamping/akun" class="btn btn-cobalt">Masuk Dasbor Pendamping</a>
            <a href="/pendamping/bantuan" class="btn btn-outline">Lihat Panduan Staf</a>
          </div>
        </article>
      </div>
    </section>

    <section id="cara-mulai">
      <h2 class="section-title">Cara Mulai dalam 3 Langkah</h2>
      <p class="section-sub">Alur singkat dari persetujuan orang tua sampai anak aktif belajar di HP atau komputer sekolah.</p>

      <div class="steps">
        <div class="step-box">
          <div class="step-num">1</div>
          <h4>Orang Tua Mengisi Izin L02</h4>
          <p>Orang tua membuka menu Izin Orang Tua, mengisi data singkat dan email, lalu mencentang persetujuan. Bukti L02 otomatis masuk ke dasbor peneliti.</p>
        </div>
        <div class="step-box">
          <div class="step-num">2</div>
          <h4>Anak Aktivasi Kode 6 Karakter</h4>
          <p>Anak memasukkan kode 6 karakter, membaca 4 kartu persetujuan remaja (Assent), lalu memilih Nama Samaran dan PIN 4 digit (tanpa email anak).</p>
        </div>
        <div class="step-box">
          <div class="step-num">3</div>
          <h4>Belajar 8 Sesi Bersama Kelas</h4>
          <p>Anak mengikuti pretest dan 8 sesi mingguan berisi Story Cards, Fakta/Mitos, Chat-Story, Kuis, serta kartu obrolan keluarga.</p>
        </div>
      </div>
    </section>

    <section id="sesi">
      <h2 class="section-title">8 Sesi Edukasi SAHAJA</h2>
      <p class="section-sub">Disusun berdasarkan model penelitian disertasi S3 Kesehatan Masyarakat FK Universitas Negeri Semarang.</p>

      <div class="sessions-grid">
        <div class="session-pill"><small>Sesi 1</small><strong>Kenalan dan Rasa Aman Remaja</strong></div>
        <div class="session-pill"><small>Sesi 2</small><strong>Perubahan Masa Remaja dan Kesehatan Diri</strong></div>
        <div class="session-pill"><small>Sesi 3</small><strong>Bagaimana IMS Menular</strong></div>
        <div class="session-pill"><small>Sesi 4</small><strong>Memilah Fakta dan Mitos IMS</strong></div>
        <div class="session-pill"><small>Sesi 5</small><strong>Berani Mengambil Keputusan Sehat</strong></div>
        <div class="session-pill"><small>Sesi 6</small><strong>Pertemanan Positif dan Batasan Diri</strong></div>
        <div class="session-pill"><small>Sesi 7</small><strong>Mengenal Layanan PKPR Puskesmas</strong></div>
        <div class="session-pill"><small>Sesi 8</small><strong>Komitmen Jaga Diri dan Refleksi</strong></div>
      </div>
    </section>

    <section>
      <div class="info-panel">
        <div>
          <h3>Perlindungan Data Anak dan Etik Penelitian</h3>
          <ul>
            <li>Disetujui KEPK FK UNNES No. <strong>700/KEPK/FK/KLE/2026</strong> (peneliti utama: dr. Henky Yoga Prasetya, NIM 2409050082).</li>
            <li>Siswa memakai <strong>Nama Samaran</strong>; identitas asli orang tua dan anak disimpan terenkripsi terpisah dari jawaban kuesioner.</li>
            <li>Bebas iklan, bebas analitik komersial, dan bebas pelacak pihak ketiga.</li>
          </ul>
        </div>
        <div>
          <h3>Pasang SAHAJA di HP Seperti Aplikasi</h3>
          <ul>
            <li><strong>HP Android (Chrome):</strong> buka <strong>/siswa/</strong> -> ketuk titik tiga kanan atas -> pilih <strong>Tambahkan ke Layar Utama (Install App)</strong>.</li>
            <li><strong>iPhone (Safari):</strong> buka <strong>/siswa/</strong> -> ketuk ikon Bagikan -> pilih <strong>Tambah ke Layar Utama</strong>.</li>
            <li>Dapat berjalan ringan di jaringan sekolah dan tetap menyimpan progres kuesioner saat sinyal lemah.</li>
          </ul>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="container footer-flex">
      <div>
        <strong>SAHAJA</strong> | Program Edukasi Kesehatan Remaja SMP (Eks-Karesidenan Pati)
      </div>
      <div class="footer-links">
        <a href="/izin-orangtua">Izin Orang Tua (L02)</a>
        <a href="/siswa/">Aplikasi Siswa</a>
        <a href="/pendamping/akun">Dasbor Staf</a>
        <a href="/privasi">Kebijakan Privasi</a>
        <a href="/hapus-akun">Hapus Akun</a>
      </div>
    </div>
  </footer>
</body>
</html>
