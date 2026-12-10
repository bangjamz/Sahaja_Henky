# Panduan Paket APK dan AAB Android (TWA Bubblewrap)

SAHAJA memakai satu basis kode Web PWA (`apps/siswa` dan `apps/pendamping`) yang dibungkus menjadi APK dan AAB Android menggunakan Trusted Web Activity (TWA) sesuai keputusan T1.

## 1. Prasyarat sebelum membuat APK/AAB produksi

1. Domain HTTPS sudah aktif di VPS Hostinger (misalnya `app.sahaja.id` untuk S1 dan `pendamping.sahaja.id` untuk S2, menunggu keputusan D2).
2. Java JDK 17 ke atas dan Android Command Line Tools (Bubblewrap dapat mengunduh otomatis saat pertama kali dijalankan).

## 2. Langkah membuat APK dan AAB

1. Masuk ke folder TWA aplikasi yang diinginkan:
   - Siswa S1: `cd V2/apps/siswa/twa`
   - Pendamping S2: `cd V2/apps/pendamping/twa`
2. Sesuaikan nilai `host`, `iconUrl`, dan `webManifestUrl` di `twa-manifest.json` bila domain final berbeda dari contoh.
3. Jalankan perintah build Bubblewrap:
   - `npx @bubblewrap/cli update`
   - `npx @bubblewrap/cli build`
4. Keluaran `app-release-signed.apk` (untuk uji langsung di HP Android) dan `app-release-bundle.aab` (untuk unggah Google Play Console) terbentuk di folder `twa/`.
5. Ambil sidik jari SHA-256 keystore (`npx @bubblewrap/cli fingerprint list`) lalu masukkan ke konfigurasi server agar `/.well-known/assetlinks.json` (dilayani `SitusController::assetLinks`) lolos verifikasi layar penuh tanpa bilah alamat Chrome.
