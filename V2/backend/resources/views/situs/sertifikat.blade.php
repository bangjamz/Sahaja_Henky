<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Sertifikat Digital SAHAJA {{ $student->certificate_code }}</title>
  <style>
    @page { size: A4 landscape; margin: 10mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      background: #e2e8f0;
      font-family: Georgia, "Times New Roman", serif;
      color: #0f172a;
    }
    .aksi {
      max-width: 1020px;
      margin: 0 auto 14px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      font-family: system-ui, sans-serif;
    }
    .btn {
      background: #0f766e;
      color: #fff;
      border: none;
      padding: 10px 18px;
      border-radius: 10px;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
    }
    .sertifikat {
      max-width: 1020px;
      aspect-ratio: 297 / 210;
      margin: 0 auto;
      background: linear-gradient(135deg, #ffffff 0%, #f0fdfa 55%, #fefce8 100%);
      border: 10px solid #0f766e;
      outline: 3px solid #d97706;
      outline-offset: -18px;
      border-radius: 12px;
      padding: 44px 64px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      text-align: center;
      position: relative;
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.14);
    }
    .atas { font-family: system-ui, sans-serif; }
    .lencana {
      display: inline-block;
      background: #0f766e;
      color: #fff;
      padding: 6px 18px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }
    h1 {
      margin: 14px 0 4px;
      font-size: 38px;
      letter-spacing: 0.06em;
      color: #0f172a;
      text-transform: uppercase;
    }
    .nomor {
      font-family: system-ui, sans-serif;
      font-size: 13px;
      color: #475569;
      margin: 0;
    }
    .penerima-label {
      font-size: 16px;
      color: #475569;
      margin: 18px 0 6px;
    }
    .nama {
      font-size: 40px;
      font-weight: 700;
      color: #0f766e;
      margin: 0;
      padding-bottom: 8px;
      border-bottom: 2px solid #cbd5e1;
      display: inline-block;
      min-width: 420px;
    }
    .deskripsi {
      max-width: 720px;
      margin: 16px auto 0;
      font-size: 16px;
      line-height: 1.65;
      color: #334155;
    }
    .bawah {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-top: 24px;
      font-family: system-ui, sans-serif;
      font-size: 13px;
      color: #334155;
      text-align: left;
    }
    .ttd-kanan { text-align: right; }
    .cap {
      display: inline-block;
      border: 2px solid #0f766e;
      color: #0f766e;
      border-radius: 999px;
      padding: 6px 14px;
      font-weight: 800;
      font-size: 12px;
      margin-bottom: 6px;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .aksi { display: none; }
      .sertifikat { box-shadow: none; max-width: none; width: 100%; height: 100%; }
    }
  </style>
</head>
<body>
  <div class="aksi">
    <button class="btn" onclick="window.print()">Unduh PDF atau Cetak Sertifikat</button>
  </div>

  <div class="sertifikat">
    <div class="atas">
      <span class="lencana">SAHAJA · Sahabat Remaja Jaga Diri</span>
      <h1>Sertifikat Penghargaan</h1>
      <p class="nomor">Nomor: {{ $student->certificate_code }}</p>
    </div>

    <div>
      <p class="penerima-label">Diberikan dengan bangga kepada:</p>
      <div class="nama">{{ $namaTampil }}</div>
      <p class="deskripsi">
        Atas partisipasi aktif dan keberhasilannya menyelesaikan program edukasi kesehatan remaja <strong>SAHAJA (Sahabat Remaja Jaga Diri)</strong> secara mandiri dan penuh tanggung jawab.
      </p>
    </div>

    <div class="bawah">
      <div>
        <div>Diterbitkan secara digital pada:</div>
        <strong>{{ ($student->certificate_issued_at ?? now())->timezone('Asia/Jakarta')->format('d/m/Y') }}</strong><br />
        <span>Kode Peserta: {{ $student->resp_code }}</span>
      </div>
      <div class="ttd-kanan">
        <div class="cap">TERVERIFIKASI DIGITAL</div><br />
        <strong>Tim Program SAHAJA</strong><br />
        <span>appsahaja.my.id</span>
      </div>
    </div>
  </div>
</body>
</html>
