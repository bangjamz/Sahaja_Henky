<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Sertifikat Digital SAHAJA {{ $student->certificate_code }}</title>
  <style>
    @page {
      size: A4 landscape;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      padding: 24px 16px 40px;
      background: #0f172a;
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .toolbar {
      width: 100%;
      max-width: 1122px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 16px;
      color: #e2e8f0;
      font-size: 14px;
    }
    .btn-cetak {
      background: linear-gradient(135deg, #14b8a6, #0f766e);
      color: #ffffff;
      border: none;
      padding: 10px 20px;
      border-radius: 10px;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
      box-shadow: 0 6px 20px rgba(20, 184, 166, 0.35);
    }
    .btn-cetak:hover { filter: brightness(1.06); }

    /* Pembungkus skala responsif: menjaga proporsi A4 Landscape 100% utuh di HP maupun desktop */
    .stage {
      width: 100%;
      max-width: 1122px;
      position: relative;
      overflow: hidden;
      border-radius: 14px;
      box-shadow: 0 28px 65px rgba(2, 6, 23, 0.55);
    }

    /* Kanvas A4 Landscape presisi tetap 1122x794px (297:210) */
    .kanvas {
      width: 1122px;
      height: 794px;
      transform-origin: top left;
      background: linear-gradient(180deg, #ffffff 0%, #f8fcfb 100%);
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      padding: 46px 76px 46px;
    }

    /* Aksen geometris modern Bright Coastal Youth (halus, profesional, ramah Gen Z) */
    .pita-atas {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 10px;
      background: linear-gradient(90deg, #0f766e 0%, #14b8a6 50%, #f59e0b 100%);
    }
    .pita-bawah {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 6px;
      background: linear-gradient(90deg, #f59e0b 0%, #14b8a6 50%, #0f766e 100%);
    }
    .bingkai {
      position: absolute;
      inset: 22px;
      border: 1.5px solid #cbd5e1;
      border-radius: 12px;
      pointer-events: none;
    }
    .aksen-kiri {
      position: absolute;
      top: -80px;
      left: -80px;
      width: 260px;
      height: 260px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(20, 184, 166, 0.16) 0%, rgba(20, 184, 166, 0) 70%);
      pointer-events: none;
    }
    .aksen-kanan {
      position: absolute;
      bottom: -90px;
      right: -80px;
      width: 300px;
      height: 300px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(245, 158, 11, 0.15) 0%, rgba(245, 158, 11, 0) 70%);
      pointer-events: none;
    }

    /* Baris 4 Logo Resmi di Atas */
    .logo-bar {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 24px;
      margin-bottom: 22px;
    }
    .logo-sahaja {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px 6px 8px;
      border-radius: 999px;
      background: #f0fdfa;
      border: 1px solid #99f6e4;
      font-size: 14px;
      font-weight: 800;
      color: #0f766e;
      letter-spacing: 0.04em;
    }
    .logo-sep {
      width: 1px;
      height: 32px;
      background: #cbd5e1;
    }
    .logo-inst {
      height: 50px;
      width: auto;
      max-width: 140px;
      object-fit: contain;
      display: block;
    }
    .logo-unnes {
      height: 50px;
      width: auto;
      object-fit: contain;
      mix-blend-mode: multiply;
      display: block;
    }

    /* Judul Sertifikat (Proporsi harmonis) */
    .header {
      position: relative;
      z-index: 2;
      text-align: center;
      width: 100%;
    }
    .judul {
      margin: 0;
      font-size: 32px;
      font-weight: 800;
      letter-spacing: 0.10em;
      color: #0f172a;
      text-transform: uppercase;
      line-height: 1.2;
    }
    .subjudul {
      margin: 6px 0 0;
      font-size: 15px;
      font-weight: 700;
      color: #0f766e;
      letter-spacing: 0.03em;
    }
    .nomor-atas {
      margin: 4px 0 0;
      font-size: 12px;
      font-weight: 600;
      color: #64748b;
      letter-spacing: 0.06em;
    }

    /* Blok Penerima (Rapat, Seimbang, 100% Centered, tanpa ruang kosong aneh) */
    .utama {
      position: relative;
      z-index: 2;
      width: 100%;
      margin-top: 30px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
    .label-penerima {
      margin: 0 0 8px;
      font-size: 14px;
      font-weight: 600;
      color: #475569;
    }
    .nama-penerima {
      margin: 0;
      width: 100%;
      text-align: center;
      font-size: 34px;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.015em;
      line-height: 1.2;
    }
    .garis-aksen {
      width: 120px;
      height: 3.5px;
      border-radius: 999px;
      background: linear-gradient(90deg, #0f766e, #14b8a6, #f59e0b);
      margin: 12px auto 16px;
    }
    .deskripsi {
      margin: 0 auto;
      max-width: 760px;
      font-size: 15px;
      line-height: 1.65;
      color: #334155;
      font-weight: 500;
    }
    .deskripsi strong { color: #0f172a; font-weight: 700; }

    /* Footer: QR Verifikasi di kiri + Penandatangan dr. Henky di kanan */
    .footer {
      position: relative;
      z-index: 2;
      width: 100%;
      margin-top: auto;
      padding: 24px 8px 0;
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 24px;
    }
    .qr-box {
      display: flex;
      align-items: center;
      gap: 12px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 10px 14px;
    }
    .qr-img {
      width: 72px;
      height: 72px;
      border-radius: 6px;
      background: #ffffff;
      padding: 3px;
      border: 1px solid #e2e8f0;
      display: block;
    }
    .qr-meta {
      text-align: left;
      font-size: 12px;
      line-height: 1.45;
      color: #475569;
    }
    .qr-meta strong {
      display: block;
      color: #0f766e;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .qr-kode {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 11px;
      color: #0f172a;
      font-weight: 700;
    }

    .ttd-box {
      text-align: center;
      min-width: 240px;
    }
    .tanggal {
      font-size: 13px;
      color: #475569;
      margin-bottom: 42px;
    }
    .garis-ttd {
      width: 220px;
      height: 1.5px;
      background: #0f172a;
      margin: 0 auto 8px;
    }
    .nama-ttd {
      font-size: 16px;
      font-weight: 800;
      color: #0f172a;
      margin: 0;
    }
    .jabatan-ttd {
      font-size: 12px;
      font-weight: 600;
      color: #64748b;
      margin: 2px 0 0;
    }

    @media print {
      body {
        background: #ffffff;
        padding: 0;
      }
      .toolbar { display: none; }
      .stage {
        max-width: none;
        width: 297mm !important;
        height: 210mm !important;
        border-radius: 0;
        box-shadow: none;
      }
      .kanvas {
        transform: none !important;
        width: 297mm;
        height: 210mm;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div>Sertifikat Digital Resmi SAHAJA · Format A4 Landscape</div>
    <button type="button" class="btn-cetak" onclick="window.print()">Unduh PDF atau Cetak Sertifikat</button>
  </div>

  <div class="stage" id="sertifikat-stage">
    <div class="kanvas" id="sertifikat-kanvas">
      <div class="pita-atas"></div>
      <div class="pita-bawah"></div>
      <div class="bingkai"></div>
      <div class="aksen-kiri"></div>
      <div class="aksen-kanan"></div>

      <div class="logo-bar">
        <div class="logo-sahaja">
          <svg width="26" height="26" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <rect width="36" height="36" rx="10" fill="#0F766E"/>
            <circle cx="18" cy="12" r="5" stroke="#5EEAD4" stroke-width="2.5"/>
            <circle cx="13" cy="22" r="5" stroke="#93C5FD" stroke-width="2.5"/>
            <circle cx="23" cy="22" r="5" stroke="#FCD34D" stroke-width="2.5"/>
          </svg>
          <span>SAHAJA</span>
        </div>
        <span class="logo-sep" aria-hidden="true"></span>
        <img src="/logo-sertifikat/kemdikbud.png" alt="Logo Kemdikbud" class="logo-inst" />
        <img src="/logo-sertifikat/kemenkes.png" alt="Logo Kemenkes RI" class="logo-inst" />
        <img src="/logo-sertifikat/unnes.png" alt="Logo UNNES" class="logo-unnes" />
      </div>

      <header class="header">
        <h1 class="judul">Sertifikat Penghargaan</h1>
        <p class="subjudul">Program Edukasi Kesehatan Remaja SAHAJA</p>
        <p class="nomor-atas">Nomor: {{ $student->certificate_code }}</p>
      </header>

      <main class="utama">
        <p class="label-penerima">Diberikan dengan bangga kepada:</p>
        <div class="nama-penerima">{{ $namaTampil }}</div>
        <div class="garis-aksen"></div>
        <p class="deskripsi">
          Atas semangat belajar, partisipasi aktif, dan keberhasilannya menyelesaikan rangkaian program edukasi kesehatan remaja <strong>SAHAJA (Sahabat Remaja Jaga Diri)</strong> sebagai langkah nyata menjadi generasi muda yang sehat, cerdas, dan percaya diri.
        </p>
      </main>

      <footer class="footer">
        <div class="qr-box">
          <img src="{{ $qrDataUri }}" alt="QR Verifikasi Sertifikat {{ $student->certificate_code }}" class="qr-img" />
          <div class="qr-meta">
            <strong>Terverifikasi Digital</strong>
            <span>Pindai QR untuk cek keaslian</span><br />
            <span class="qr-kode">{{ $student->certificate_code }}</span>
          </div>
        </div>

        <div class="ttd-box">
          <div class="tanggal">{{ ($student->certificate_issued_at ?? now())->timezone('Asia/Jakarta')->translatedFormat('d F Y') }}</div>
          <div class="garis-ttd"></div>
          <p class="nama-ttd">dr. Henky Yoga Prasetya</p>
          <p class="jabatan-ttd">Inisiator Program SAHAJA</p>
        </div>
      </footer>
    </div>
  </div>

  <script>
    (function () {
      const stage = document.getElementById('sertifikat-stage');
      const kanvas = document.getElementById('sertifikat-kanvas');
      function sesuaikanSkala() {
        const lebar = stage.clientWidth;
        const skala = Math.min(1, lebar / 1122);
        kanvas.style.transform = 'scale(' + skala + ')';
        stage.style.height = Math.round(794 * skala) + 'px';
      }
      sesuaikanSkala();
      window.addEventListener('resize', sesuaikanSkala);
    })();
  </script>
</body>
</html>
