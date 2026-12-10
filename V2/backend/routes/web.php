<?php

use App\Http\Controllers\Situs\SitusController;
use Illuminate\Support\Facades\Route;

// S3 Situs SAHAJA (Blade ringan tanpa pelacak pihak ketiga).
Route::get('/', [SitusController::class, 'beranda'])->name('situs.beranda');
Route::get('/situs', [SitusController::class, 'beranda'])->name('situs.halaman');
Route::get('/keluarga/{token}', [SitusController::class, 'keluarga'])->name('situs.keluarga');
Route::get('/izin-orangtua', [SitusController::class, 'izinOrangTua'])->name('situs.izin-orangtua');
Route::get('/izin-orangtua/cetak/{kode}', [SitusController::class, 'cetakIzinOrangTua'])->name('situs.izin-orangtua.cetak');
Route::get('/sertifikat/{kode}', [SitusController::class, 'sertifikat'])->name('situs.sertifikat');
Route::get('/privasi', [SitusController::class, 'privasi'])->name('situs.privasi');
Route::get('/hapus-akun', [SitusController::class, 'hapusAkun'])->name('situs.hapus-akun');
Route::get('/.well-known/assetlinks.json', [SitusController::class, 'assetLinks'])->name('situs.assetlinks');
