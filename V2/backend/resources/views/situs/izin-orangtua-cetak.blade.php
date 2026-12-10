<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Bukti Persetujuan Orang Tua (L02) {{ $consent->consent_code }}</title>
  <style>
    body { font-family: Georgia, "Times New Roman", serif; color: #111827; margin: 0; padding: 28px; background: #f8fafc; }
    .kertas { max-width: 720px; margin: 0 auto; background: #ffffff; padding: 36px 40px; border: 1px solid #cbd5e1; border-radius: 6px; }
    h1 { font-size: 18px; text-align: center; margin: 0 0 4px; text-transform: uppercase; }
    .sub { font-size: 13px; text-align: center; color: #475569; margin: 0 0 20px; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
    th { background: #f2f2f2; width: 34%; font-weight: 700; }
    .pernyataan { font-size: 14px; line-height: 1.65; margin: 16px 0; text-align: justify; }
    .ttd { display: flex; justify-content: space-between; margin-top: 28px; font-size: 13px; }
    .aksi { max-width: 720px; margin: 0 auto 14px; display: flex; gap: 10px; justify-content: flex-end; font-family: system-ui, sans-serif; }
    .btn { background: #0f766e; color: #fff; border: none; padding: 9px 16px; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 14px; }
    @media print {
      body { background: #fff; padding: 0; }
      .kertas { border: none; padding: 10px; }
      .aksi { display: none; }
    }
  </style>
</head>
<body>
  <div class="aksi">
    <button class="btn" onclick="window.print()">Cetak atau Simpan PDF</button>
  </div>

  <div class="kertas">
    <h1>Lembar Persetujuan Orang Tua atau Wali (Informed Consent L02)</h1>
    <p class="sub">
      Penelitian Disertasi S3 Kesehatan Masyarakat FK Universitas Negeri Semarang (dr. Henky Yoga Prasetya)<br />
      KEPK FK UNNES No. 700/KEPK/FK/KLE/2026 | Aplikasi Edukasi Remaja SAHAJA
    </p>

    <table>
      <tr>
        <th>Nomor Bukti L02</th>
        <td><strong>{{ $consent->consent_code }}</strong></td>
      </tr>
      <tr>
        <th>Kode Responden Anonim</th>
        <td>{{ $consent->student?->resp_code ?? '-' }}</td>
      </tr>
      <tr>
        <th>Tanggal dan Waktu Persetujuan</th>
        <td>{{ $consent->agreed_at->timezone('Asia/Jakarta')->format('d/m/Y H:i') }} WIB</td>
      </tr>
      <tr>
        <th>Nama Orang Tua atau Wali</th>
        <td>{{ $consent->parent_name_enc }} ({{ ucfirst($consent->relation) }})</td>
      </tr>
      <tr>
        <th>Email Orang Tua atau Wali</th>
        <td>{{ $consent->parent_email_enc }}</td>
      </tr>
      <tr>
        <th>Nama Lengkap Siswa</th>
        <td>{{ $consent->student_name_enc }}</td>
      </tr>
      <tr>
        <th>Sekolah dan Kelas</th>
        <td>{{ $consent->school_name }} / Kelas {{ $consent->class_name }}</td>
      </tr>
    </table>

    <p class="pernyataan">
      Saya yang bertanda tangan secara elektronik di atas menyatakan telah membaca dan memahami penjelasan mengenai tujuan, prosedur 8 sesi edukasi kesehatan remaja melalui aplikasi SAHAJA, perlindungan kerahasiaan identitas anak, serta hak untuk mengundurkan diri kapan saja tanpa konsekuensi akademik. Dengan ini saya menyatakan <strong>MENYETUJUI</strong> keikutsertaan putra/putri saya dalam penelitian ini secara sadar dan sukarela.
    </p>

    <div class="ttd">
      <div>
        Mengetahui,<br />
        Peneliti Utama<br /><br /><br />
        <strong>dr. Henky Yoga Prasetya</strong><br />
        NIM 2409050082 (FK UNNES)
      </div>
      <div>
        Disetujui secara elektronik pada {{ $consent->agreed_at->timezone('Asia/Jakarta')->format('d/m/Y') }}<br />
        Orang Tua atau Wali<br /><br /><br />
        <strong>{{ $consent->parent_name_enc }}</strong><br />
        Tercatat digital ({{ $consent->consent_code }})
      </div>
    </div>
  </div>
</body>
</html>
