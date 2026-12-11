<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>SAHAJA: Sahabat Remaja Jaga Diri</title>
  <link rel="icon" type="image/png" href="/favicon.png" />
  <meta name="description" content="Aplikasi belajar kesehatan remaja yang seru, aman, dan ramah untuk siswa SMP bersama maskot Saja dan Haja." />
  <style>
    :root {
      --bg: #f4f7fc;
      --surface: #ffffff;
      --primary: #1d4ed8;
      --primary-dark: #1e3a8a;
      --primary-soft: #dbeafe;
      --accent: #d97706;
      --accent-soft: #fef3c7;
      --text: #0f172a;
      --muted: #475569;
      --border: #dce5f2;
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
    .container { max-width: 1040px; margin: 0 auto; padding: 0 20px; }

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
      background: linear-gradient(135deg, #1e3a8a, #2563eb);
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
    .btn-amber { background: var(--accent); color: #fff; }
    .btn-amber:hover { background: #b45309; }
    .btn-outline {
      background: #fff;
      color: var(--primary-dark);
      border: 1.5px solid var(--border);
    }
    .btn-outline:hover { background: var(--primary-soft); }

    .hero { padding: 40px 0 28px; }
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
      background: linear-gradient(180deg, #dbeafe 0%, #eff6ff 100%);
      border: 1px solid var(--border);
      padding: 20px;
      box-shadow: 0 12px 30px rgba(29, 78, 216, 0.10);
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

    .cards-2 {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
    }
    .role-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 18px;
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
    .role-card h3 { margin: 0 0 8px; font-size: 20px; }
    .role-card p { margin: 0; font-size: 14px; color: var(--muted); }
    .role-actions { display: flex; flex-wrap: wrap; gap: 10px; }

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
      .hero-grid, .cards-2, .steps, .info-panel { grid-template-columns: 1fr; }
      .sessions-grid { grid-template-columns: repeat(2, 1fr); }
      .nav-links { display: none; }
    }
  </style>
</head>
<body>
  <header>
    <div class="container nav">
      <a href="/" class="brand">
        <img src="/logo-sertifikat/logo-sahaja.png" alt="Logo SAHAJA" style="width:36px;height:36px;border-radius:10px;object-fit:contain;display:block;" />
        <span>SAHAJA</span>
      </a>
      <nav class="nav-links" aria-label="Navigasi utama">
        <a href="#mulai">Mulai</a>
        <a href="#cara-mulai">Cara Pakai</a>
        <a href="#sesi">8 Topik Seru</a>
        <a href="/privasi">Privasi</a>
      </nav>
      <a href="/siswa/aktivasi" class="btn btn-primary">Masuk Siswa</a>
    </div>
  </header>

  <main class="container">
    <section class="hero">
      <div class="hero-grid">
        <div>
          <span class="badge">Teman Belajar Kesehatan Remaja SMP</span>
          <h1>SAHAJA: Sahabat Remaja Jaga Diri</h1>
          <p>
            Ruang belajar kesehatan remaja yang seru, hangat, dan aman untuk siswa SMP. Belajar lewat cerita interaktif, kartu fakta dan mitos, serta kuis ringan bersama maskot Saja dan Haja, tanpa iklan dan tetap menjaga privasimu.
          </p>
          <div class="hero-actions">
            <a href="/siswa/aktivasi" class="btn btn-primary">Aktivasi atau Masuk Siswa</a>
            <a href="/izin-orangtua" class="btn btn-amber">Izin Orang Tua</a>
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

    <section id="mulai">
      <h2 class="section-title">Mulai dari Sini</h2>
      <p class="section-sub">Pilih pintu masuk untuk siswa SMP atau untuk orang tua yang ingin memberikan persetujuan.</p>

      <div class="cards-2">
        <article class="role-card">
          <div>
            <span class="role-tag tag-student">Untuk Siswa SMP</span>
            <h3>Buka Aplikasi SAHAJA</h3>
            <p>
              Sudah punya kode 6 karakter dari orang tua atau guru? Aktifkan akunmu, pilih nama samaran seru, buat PIN 4 digit, lalu jelajahi 8 topik belajar bersama Saja dan Haja.
            </p>
          </div>
          <div class="role-actions">
            <a href="/siswa/aktivasi" class="btn btn-primary">Aktivasi atau Masuk dengan PIN</a>
            <a href="/siswa/" class="btn btn-outline">Buka Beranda</a>
          </div>
        </article>

        <article class="role-card">
          <div>
            <span class="role-tag tag-parent">Untuk Orang Tua atau Wali</span>
            <h3>Persetujuan Orang Tua</h3>
            <p>
              Berikan izin agar putra/putri Bapak/Ibu dapat mengikuti program belajar kesehatan remaja SAHAJA. Begitu disetujui, kode aktivasi 6 karakter anak langsung tampil di layar.
            </p>
          </div>
          <div class="role-actions">
            <a href="/izin-orangtua" class="btn btn-amber">Isi Izin Orang Tua Sekarang</a>
          </div>
        </article>
      </div>
    </section>

    <section id="cara-mulai">
      <h2 class="section-title">Cara Mulai dalam 3 Langkah Mudah</h2>
      <p class="section-sub">Cukup beberapa menit untuk langsung siap belajar di HP atau komputer.</p>

      <div class="steps">
        <div class="step-box">
          <div class="step-num">1</div>
          <h4>Izin Orang Tua</h4>
          <p>Orang tua mengisi formulir persetujuan singkat, lalu langsung menerima kode aktivasi 6 karakter untuk diberikan ke anak.</p>
        </div>
        <div class="step-box">
          <div class="step-num">2</div>
          <h4>Buat Nama Samaran dan PIN</h4>
          <p>Siswa memasukkan kode 6 karakter, memilih nama samaran keren, dan membuat PIN 4 digit agar privasi tetap terjaga.</p>
        </div>
        <div class="step-box">
          <div class="step-num">3</div>
          <h4>Jelajahi 8 Sesi Interaktif</h4>
          <p>Belajar seru lewat kartu cerita, flip card fakta dan mitos, obrolan interaktif, jeda napas tenang, dan kuis ringan.</p>
        </div>
      </div>
    </section>

    <section id="sesi">
      <h2 class="section-title">8 Topik Seru di SAHAJA</h2>
      <p class="section-sub">Materi singkat dan mudah dipahami untuk menemani masa remaja yang sehat dan percaya diri.</p>

      <div class="sessions-grid">
        <div class="session-pill"><small>Sesi 1</small><strong>Kenalan dan Rasa Aman Remaja</strong></div>
        <div class="session-pill"><small>Sesi 2</small><strong>Perubahan Masa Remaja dan Kesehatan Diri</strong></div>
        <div class="session-pill"><small>Sesi 3</small><strong>Mengenal Kesehatan Reproduksi Remaja</strong></div>
        <div class="session-pill"><small>Sesi 4</small><strong>Memilah Fakta dan Mitos Kesehatan</strong></div>
        <div class="session-pill"><small>Sesi 5</small><strong>Berani Mengambil Keputusan Sehat</strong></div>
        <div class="session-pill"><small>Sesi 6</small><strong>Pertemanan Positif dan Batasan Diri</strong></div>
        <div class="session-pill"><small>Sesi 7</small><strong>Mengenal Layanan Kesehatan Remaja</strong></div>
        <div class="session-pill"><small>Sesi 8</small><strong>Komitmen Jaga Diri dan Refleksi</strong></div>
      </div>
    </section>

    <section>
      <div class="info-panel">
        <div>
          <h3>Aman dan Ramah untuk Remaja</h3>
          <ul>
            <li><strong>Pakai Nama Samaran:</strong> Siswa tidak perlu memasukkan email atau nomor HP saat belajar.</li>
            <li><strong>Bebas Iklan dan Pelacak:</strong> Tidak ada iklan mengganggu dan tidak membagikan data ke pihak ketiga.</li>
            <li><strong>Ruang Tanya Terjaga:</strong> Setiap pertanyaan di ruang diskusi diperiksa terlebih dahulu agar tetap sopan dan nyaman.</li>
          </ul>
        </div>
        <div>
          <h3>Pasang SAHAJA di Layar Utama HP</h3>
          <ul>
            <li><strong>HP Android (Chrome):</strong> buka <strong>Aplikasi SAHAJA</strong> -> ketuk titik tiga kanan atas -> pilih <strong>Tambahkan ke Layar Utama (Install App)</strong>.</li>
            <li><strong>iPhone (Safari):</strong> buka <strong>Aplikasi SAHAJA</strong> -> ketuk ikon Bagikan -> pilih <strong>Tambah ke Layar Utama</strong>.</li>
            <li>Ringan digunakan di HP dan tetap nyaman dipakai meski sinyal internet sedang lemah.</li>
          </ul>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="container footer-flex">
      <div>
        <strong>SAHAJA</strong> | Sahabat Remaja Jaga Diri
      </div>
      <div class="footer-links">
        <a href="/siswa/">Aplikasi Siswa</a>
        <a href="/izin-orangtua">Izin Orang Tua</a>
        <a href="/privasi">Kebijakan Privasi</a>
        <a href="/hapus-akun">Hapus Akun</a>
      </div>
    </div>
  </footer>
</body>
</html>
