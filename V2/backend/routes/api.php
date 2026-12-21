<?php

use App\Http\Controllers\Api\AktivitasSiswaController;
use App\Http\Controllers\Api\AuthSiswaController;
use App\Http\Controllers\Api\AuthStafController;
use App\Http\Controllers\Api\IzinOrangTuaController;
use App\Http\Controllers\Api\KelasController;
use App\Http\Controllers\Api\KelolaStafController;
use App\Http\Controllers\Api\KontenSesiController;
use App\Http\Controllers\Api\ModerasiController;
use App\Http\Controllers\Api\PenelitianController;
use App\Http\Controllers\Api\PengukuranController;
use App\Http\Controllers\Api\RuangController;
use App\Http\Controllers\Api\SiswaSayaController;
use App\Http\Controllers\Api\ValidasiAhliController;
use App\Http\Middleware\AksesMateri;
use Illuminate\Support\Facades\Route;

// Setiap rute di sini wajib memanggil Policy (atau token satu-fungsi yang teruji)
// dan punya uji di tests/Akses (dokumen 10 bagian 3).

// Autentikasi staf (publik dengan throttle).
Route::middleware('throttle:20,1')->group(function (): void {
    Route::post('/auth/masuk', [AuthStafController::class, 'masuk'])->name('auth.masuk');
    Route::post('/auth/lupa-sandi', [AuthStafController::class, 'lupaSandi'])->name('auth.lupa-sandi');
    Route::post('/auth/reset-sandi', [AuthStafController::class, 'resetSandi'])->name('auth.reset-sandi');

    // Aktivasi, daftar 1 pintu ala EULA, dan masuk ulang siswa.
    Route::post('/siswa/aktivasi', [AuthSiswaController::class, 'aktivasi'])->name('siswa.aktivasi');
    Route::post('/siswa/masuk', [AuthSiswaController::class, 'masuk'])->name('siswa.masuk');

    // Formulir Informed Consent L02 Digital Orang Tua -> terbitkan kode aktivasi anak.
    Route::post('/izin-orangtua', [IzinOrangTuaController::class, 'simpan'])->name('izin-orangtua.simpan');
});

// Konten edukasi 8 sesi (terbatas untuk S1 siswa dan proyektor S2).
Route::middleware(['auth:sanctum', AksesMateri::class])->get('/konten/sesi', [KontenSesiController::class, 'index'])->name('konten.sesi.index');
Route::middleware(['auth:sanctum', AksesMateri::class])->get('/konten/sesi/{nomor}', [KontenSesiController::class, 'show'])->name('konten.sesi.show');

Route::middleware(['auth:sanctum', 'siswa'])->group(function (): void {
    Route::post('/siswa/progres', [RuangController::class, 'progres']);
    Route::post('/siswa/draf', [PengukuranController::class, 'draft'])->middleware('throttle:90,1');
    Route::get('/siswa/instrumen', [PengukuranController::class, 'baca']);
    Route::post('/siswa/instrumen', [PengukuranController::class, 'kirim']);
    Route::get('/siswa/saya', SiswaSayaController::class)->name('siswa.saya');
    Route::post('/siswa/profil', [AuthSiswaController::class, 'perbaruiProfil'])->name('siswa.profil');
    Route::post('/siswa/sertifikat', [AuthSiswaController::class, 'terbitkanSertifikat'])->name('siswa.sertifikat');
    Route::post('/siswa/perasaan', [AktivitasSiswaController::class, 'simpanPerasaan'])->name('siswa.perasaan');
    Route::post('/siswa/bantuan', [AktivitasSiswaController::class, 'mintaBicaraGuru'])->name('siswa.bantuan');
    Route::post('/siswa/forum', [AktivitasSiswaController::class, 'kirimForum'])->name('siswa.forum');
});

Route::middleware(['auth:sanctum', 'staf'])->group(function (): void {
    Route::match(['get', 'post'], '/staf/bantuan/{kelas}', [AktivitasSiswaController::class, 'bantuanKelas']);
    Route::post('/staf/logbook', [PengukuranController::class, 'catat']);
    Route::get('/staf/ruang', [RuangController::class, 'index']);
    Route::post('/staf/tahap/{kelas}', [RuangController::class, 'tahap']);
    Route::post('/staf/keterbacaan/{kelas}', [RuangController::class, 'keterbacaan']);
    Route::post('/staf/observasi/{kelas}', [RuangController::class, 'observasi']);
    Route::post('/staf/keputusan/{student}', [RuangController::class, 'keputusan']);
    Route::post('/staf/cabut/{lembar}', [RuangController::class, 'cabut']);
    Route::get('/auth/saya', [AuthStafController::class, 'saya'])->name('auth.saya');
    Route::post('/auth/keluar', [AuthStafController::class, 'keluar'])->name('auth.keluar');
    Route::post('/auth/ganti-sandi', [AuthStafController::class, 'gantiSandi'])->name('auth.ganti-sandi');

    Route::get('/staf', [KelolaStafController::class, 'index'])->name('staf.index');
    Route::post('/staf', [KelolaStafController::class, 'store'])->name('staf.store');
    Route::delete('/staf/{user}/peran/{assignment}', [KelolaStafController::class, 'revokeRole'])->name('staf.revoke-role');

    Route::get('/staf/izin-orangtua', [IzinOrangTuaController::class, 'daftar'])->name('staf.izin-orangtua.index');
    Route::post('/staf/siswa/bulk', [IzinOrangTuaController::class, 'imporMassal'])->name('staf.siswa.bulk');
    Route::post('/staf/siswa/{student}/identitas', [AuthSiswaController::class, 'correctIdentity']);
    Route::post('/staf/siswa/{student}/reset-pin', [AuthSiswaController::class, 'resetPin'])->name('staf.siswa.reset-pin');
    Route::put('/staf/konten/sesi/{nomor}', [KontenSesiController::class, 'update'])->name('staf.konten.sesi.update');
    Route::post('/staf/konten/unggah-gambar', [KontenSesiController::class, 'unggahGambar'])->name('staf.konten.unggah-gambar');

    Route::get('/kelas/{kelas}', [KelasController::class, 'show'])->name('kelas.show');
    Route::get('/moderasi/{kelas}', [ModerasiController::class, 'antreanKelas'])->name('moderasi.kelas');
    Route::post('/moderasi/post/{post}', [ModerasiController::class, 'putuskanPost'])->name('moderasi.post');

    Route::get('/penelitian/{program}/ringkasan', [PenelitianController::class, 'ringkasan'])->name('penelitian.ringkasan');
    Route::get('/penelitian/{program}/statistik', [PenelitianController::class, 'statistik'])->name('penelitian.statistik');
    Route::get('/penelitian/{program}/ekspor/excel', [PenelitianController::class, 'eksporExcel'])->name('penelitian.ekspor.excel');
    Route::post('/penelitian/{program}/validasi-ahli', [PenelitianController::class, 'buatUndanganValidasi'])->name('penelitian.validasi-ahli.store');
});

// Portal validasi ahli berbasis token acak (L07, L08, L09 CVI); tidak mengakses data siswa.
Route::get('/validasi-ahli/{token}', [ValidasiAhliController::class, 'show'])->name('validasi-ahli.show');
Route::post('/validasi-ahli/{token}', [ValidasiAhliController::class, 'submit'])->name('validasi-ahli.submit');
