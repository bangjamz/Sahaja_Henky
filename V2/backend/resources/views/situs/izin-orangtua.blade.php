@extends('situs.layout')

@section('judul', 'Persetujuan Orang Tua (L02) - SAHAJA')

@section('konten')
<div class="kartu">
  <span class="lencana">Informed Consent L02 Digital</span>
  <h1>Persetujuan Orang Tua atau Wali Peserta Didik</h1>
  <p class="mutasi">
    Program Edukasi Kesehatan Remaja SAHAJA (Penelitian Disertasi S3 Kesehatan Masyarakat FK UNNES oleh dr. Henky Yoga Prasetya, KEPK FK UNNES No. 700/KEPK/FK/KLE/2026).
  </p>

  <div class="kotak-info" style="margin:16px 0;">
    <strong>Ringkasan Informasi Penelitian:</strong>
    <ul style="margin:8px 0 0 18px; line-height:1.6;">
      <li>Program terdiri dari 8 sesi edukasi kesehatan remaja dan pencegahan Infeksi Menular Seksual (IMS) melalui aplikasi web SAHAJA.</li>
      <li>Identitas asli putra/putri Bapak/Ibu disimpan terenkripsi terpisah dan tidak pernah ditampilkan pada forum atau laporan penelitian.</li>
      <li>Partisipasi bersifat sukarela. Orang tua atau siswa berhak mengundurkan diri kapan saja tanpa konsekuensi akademik.</li>
      <li>Setelah Bapak/Ibu menyetujui formulir ini, sistem otomatis menerbitkan <strong>Kode Aktivasi 6 karakter</strong> agar anak dapat langsung mengaktifkan akun, serta bukti L02 yang dapat dicetak.</li>
    </ul>
  </div>

  <form id="form-consent" style="display:grid; gap:14px; margin-top:16px;">
    <div>
      <label for="parent_name" style="display:block; font-weight:700; margin-bottom:4px;">Nama Lengkap Orang Tua atau Wali</label>
      <input id="parent_name" name="parent_name" required minlength="3" maxlength="120" placeholder="Contoh: Budi Santoso"
        style="width:100%; padding:10px 12px; border:1px solid #cbd5e1; border-radius:10px; font-size:15px;" />
    </div>

    <div>
      <label for="relation" style="display:block; font-weight:700; margin-bottom:4px;">Hubungan dengan Siswa</label>
      <select id="relation" name="relation" required
        style="width:100%; padding:10px 12px; border:1px solid #cbd5e1; border-radius:10px; font-size:15px; background:#fff;">
        <option value="ibu">Ibu Kandung</option>
        <option value="ayah">Ayah Kandung</option>
        <option value="wali">Wali Resmi</option>
      </select>
    </div>

    <div>
      <label for="parent_email" style="display:block; font-weight:700; margin-bottom:4px;">Email Aktif Orang Tua atau Wali</label>
      <input id="parent_email" name="parent_email" type="email" required maxlength="255" placeholder="nama@email.com"
        style="width:100%; padding:10px 12px; border:1px solid #cbd5e1; border-radius:10px; font-size:15px;" />
      <small class="mutasi">Digunakan untuk arsip bukti persetujuan L02 dan komunikasi resmi penelitian.</small>
    </div>

    <div>
      <label for="student_name" style="display:block; font-weight:700; margin-bottom:4px;">Nama Lengkap Siswa</label>
      <input id="student_name" name="student_name" required minlength="3" maxlength="120" placeholder="Sesuai daftar absen sekolah"
        style="width:100%; padding:10px 12px; border:1px solid #cbd5e1; border-radius:10px; font-size:15px;" />
    </div>

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
      <div>
        <label for="school_name" style="display:block; font-weight:700; margin-bottom:4px;">Nama Sekolah (SMP)</label>
        <input id="school_name" name="school_name" required minlength="3" maxlength="120" placeholder="Contoh: SMPN 1 Pati"
          style="width:100%; padding:10px 12px; border:1px solid #cbd5e1; border-radius:10px; font-size:15px;" />
      </div>
      <div>
        <label for="class_name" style="display:block; font-weight:700; margin-bottom:4px;">Kelas</label>
        <input id="class_name" name="class_name" required minlength="1" maxlength="60" placeholder="Contoh: 8A"
          style="width:100%; padding:10px 12px; border:1px solid #cbd5e1; border-radius:10px; font-size:15px;" />
      </div>
    </div>

    <label style="display:flex; gap:10px; align-items:flex-start; background:#f8fafc; padding:12px; border-radius:10px; border:1px solid #cbd5e1; cursor:pointer;">
      <input id="agreed" name="agreed" type="checkbox" required style="margin-top:4px; width:18px; height:18px;" />
      <span style="font-size:14px; line-height:1.5;">
        Saya menyatakan telah membaca penjelasan di atas dan <strong>menyetujui secara sadar dan sukarela</strong> keikutsertaan putra/putri saya dalam program edukasi kesehatan remaja SAHAJA.
      </span>
    </label>

    <div id="pesan-galat" style="display:none; color:#991b1b; background:#fef2f2; border:1px solid #fecaca; padding:10px 12px; border-radius:10px; font-size:14px;"></div>

    <button id="tombol-kirim" type="submit" class="tombol" style="border:none; cursor:pointer; width:100%; padding:13px;">
      Setujui L02 dan Terbitkan Kode Aktivasi Anak
    </button>
  </form>

  <div id="hasil-consent" style="display:none; margin-top:20px; padding:18px; border-radius:14px; background:#ecfdf5; border:1px solid #a7f3d0;">
    <h2 style="margin-top:0; color:#065f46;">Persetujuan L02 Tercatat</h2>
    <p style="margin:6px 0;">Terima kasih. Persetujuan Bapak/Ibu telah tersimpan di dasbor peneliti dr. Henky. Berikan <strong>Kode Aktivasi</strong> berikut kepada putra/putri Bapak/Ibu:</p>

    <div style="text-align:center; background:#ffffff; border:2px dashed #0f766e; border-radius:12px; padding:16px; margin:14px 0;">
      <div style="font-size:13px; color:#475569;">Kode Aktivasi Anak (berlaku 14 hari)</div>
      <div id="kode-aktivasi-teks" style="font-size:34px; font-weight:800; letter-spacing:6px; color:#0f766e; margin:6px 0;"></div>
      <div style="font-size:13px; color:#475569;">Kode Responden: <strong id="kode-resp-teks"></strong> | Nomor Bukti L02: <strong id="kode-l02-teks"></strong></div>
    </div>

    <div style="display:flex; flex-wrap:wrap; gap:10px; margin-top:12px;">
      <a id="link-aktivasi" href="/aktivasi" class="tombol" style="flex:1; text-align:center;">Lanjut Aktivasi Akun Anak Sekarang</a>
      <a id="link-cetak" href="#" target="_blank" rel="noopener" class="tombol sekunder" style="flex:1; text-align:center;">Cetak atau Simpan PDF Bukti L02</a>
    </div>
  </div>
</div>

<script>
document.getElementById('form-consent').addEventListener('submit', async function (e) {
  e.preventDefault();
  const galat = document.getElementById('pesan-galat');
  const tombol = document.getElementById('tombol-kirim');
  galat.style.display = 'none';
  tombol.disabled = true;
  tombol.textContent = 'Menyimpan persetujuan...';

  const payload = {
    parent_name: document.getElementById('parent_name').value.trim(),
    relation: document.getElementById('relation').value,
    parent_email: document.getElementById('parent_email').value.trim(),
    student_name: document.getElementById('student_name').value.trim(),
    school_name: document.getElementById('school_name').value.trim(),
    class_name: document.getElementById('class_name').value.trim(),
    agreed: document.getElementById('agreed').checked
  };

  try {
    const res = await fetch('/api/izin-orangtua', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || data.pesan || 'Gagal menyimpan persetujuan. Periksa kembali isian Anda.');
    }
    document.getElementById('form-consent').style.display = 'none';
    document.getElementById('kode-aktivasi-teks').textContent = data.kode_aktivasi;
    document.getElementById('kode-resp-teks').textContent = data.resp_code;
    document.getElementById('kode-l02-teks').textContent = data.consent_code;
    document.getElementById('link-aktivasi').href = data.tautan_aktivasi_siswa;
    document.getElementById('link-cetak').href = data.tautan_cetak_bukti;
    document.getElementById('hasil-consent').style.display = 'block';
  } catch (err) {
    galat.textContent = err.message;
    galat.style.display = 'block';
    tombol.disabled = false;
    tombol.textContent = 'Setujui L02 dan Terbitkan Kode Aktivasi Anak';
  }
});
</script>
@endsection
