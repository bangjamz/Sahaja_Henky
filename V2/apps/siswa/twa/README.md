# Panduan Paket APK dan AAB Android (TWA Bubblewrap)

SAHAJA memakai satu basis kode Web PWA (`apps/siswa` dan `apps/pendamping`) yang dibungkus menjadi APK dan AAB Android menggunakan Trusted Web Activity (TWA) sesuai keputusan T1.

## 1. Prasyarat sebelum membuat APK dan AAB produksi

1. Domain HTTPS aktif di VPS (`https://appsahaja.my.id/siswa/` untuk S1).
2. Java JDK 17 dan Android Command Line Tools (otomatis dipasang Bubblewrap di `~/.bubblewrap/`).
3. Keystore penandatanganan rilis disimpan di luar repo Git (dengan izin `chmod 600` dan cadangan aman terpisah). Jangan pernah menyimpan berkas `*.keystore` atau kata sandinya di dalam repositori.

## 2. Langkah membuat APK dan AAB bertanda tangan

1. Pastikan `twa-manifest.json` mengarah ke `host: "appsahaja.my.id"`, `startUrl: "/siswa/"`, `webManifestUrl: "https://appsahaja.my.id/siswa/manifest.webmanifest"`, dan ikon Kuncup 512 px.
2. Bangun proyek Android TWA dan tanda tangani rilis dengan Bubblewrap memakai keystore dari folder rahasia lokal:
   - `pnpm dlx @bubblewrap/cli update --skipVersionUpgrade`
   - `pnpm dlx @bubblewrap/cli build`
3. Verifikasi tanda tangan APK dengan `apksigner verify --verbose app-release-signed.apk`.
4. Ambil sidik jari SHA-256 sertifikat (`keytool -list -v -keystore <keystore>`) lalu masukkan ke variabel lingkungan server `SAHAJA_TWA_SHA256_FINGERPRINTS` pada kontainer produksi agar `https://appsahaja.my.id/.well-known/assetlinks.json` (dilayani `SitusController::assetLinks`) lolos verifikasi layar penuh tanpa bilah alamat Chrome.
5. Uji APK di perangkat Android fisik terlebih dahulu sebelum dibagikan ke sekolah. Pastikan siswa tetap dapat memakai tautan web `https://appsahaja.my.id/siswa/` bila tidak memasang APK.
