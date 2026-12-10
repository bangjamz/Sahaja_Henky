<?php

namespace App\Http\Controllers\Situs;

use App\Http\Controllers\Controller;
use App\Models\ParentConsent;
use App\Models\Student;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\View\View;

/**
 * S3 Situs SAHAJA (Blade ringan tanpa pelacak pihak ketiga).
 * Menyediakan Halaman Keluarga, Kebijakan Privasi, Hapus Akun, dan Digital Asset Links TWA.
 */
class SitusController extends Controller
{
    public function beranda(): View
    {
        return view('situs.beranda');
    }

    public function keluarga(string $token): View
    {
        $kartu = [
            ['minggu' => 1, 'topik' => 'Kenalan dan Rasa Aman di Rumah', 'tanya' => 'Kegiatan apa yang paling menyenangkan di sekolah minggu ini?'],
            ['minggu' => 2, 'topik' => 'Perubahan Masa Remaja', 'tanya' => 'Apakah ada hal baru tentang kesehatan remaja yang ingin didiskusikan bersama?'],
            ['minggu' => 3, 'topik' => 'Fakta Penularan yang Benar', 'tanya' => 'Pernah dengar info kesehatan di media sosial yang bikin ragu?'],
            ['minggu' => 4, 'topik' => 'Memilah Fakta dan Mitos', 'tanya' => 'Bagaimana biasanya kamu memastikan suatu berita itu benar?'],
            ['minggu' => 5, 'topik' => 'Berani Mengambil Keputusan Sehat', 'tanya' => 'Kalau ada ajakan teman yang bikin tidak nyaman, bagaimana cara menolaknya?'],
            ['minggu' => 6, 'topik' => 'Lingkungan Pertemanan yang Positif', 'tanya' => 'Siapa teman yang paling membuatmu merasa dihargai di sekolah?'],
            ['minggu' => 7, 'topik' => 'Mengenal Layanan Kesehatan Remaja', 'tanya' => 'Tahukah kamu bahwa Puskesmas punya layanan PKPR khusus remaja?'],
            ['minggu' => 8, 'topik' => 'Komitmen Menjaga Diri', 'tanya' => 'Hal baik apa yang paling ingin terus kamu jaga ke depannya?'],
        ];

        return view('situs.keluarga', [
            'token' => $token,
            'kartu' => $kartu,
        ]);
    }

    public function privasi(): View
    {
        return view('situs.privasi');
    }

    public function hapusAkun(): View
    {
        return view('situs.hapus-akun');
    }

    public function izinOrangTua(): View
    {
        return view('situs.izin-orangtua');
    }

    public function cetakIzinOrangTua(string $kode): Response
    {
        $consent = ParentConsent::query()
            ->with('student')
            ->where('consent_code', strtoupper(trim($kode)))
            ->firstOrFail();

        return response()
            ->view('situs.izin-orangtua-cetak', ['consent' => $consent])
            ->header('X-Robots-Tag', 'noindex, nofollow');
    }

    public function sertifikat(string $kode): Response
    {
        $student = Student::query()
            ->where('certificate_code', strtoupper(trim($kode)))
            ->firstOrFail();

        $consent = ParentConsent::query()
            ->where('student_id', $student->id)
            ->latest('agreed_at')
            ->first();

        $namaTampil = $consent?->student_name_enc ?: ($student->pseudonym ?: $student->resp_code);
        $appUrl = rtrim((string) config('app.url', 'https://appsahaja.my.id'), '/');
        $verifyUrl = $appUrl.'/sertifikat/'.$student->certificate_code;

        $qrOptions = new QROptions([
            'outputBase64' => true,
            'scale' => 5,
            'quietzoneSize' => 2,
        ]);
        $qrDataUri = (string) (new QRCode($qrOptions))->render($verifyUrl);

        return response()
            ->view('situs.sertifikat', [
                'student' => $student,
                'namaTampil' => $namaTampil,
                'verifyUrl' => $verifyUrl,
                'qrDataUri' => $qrDataUri,
            ])
            ->header('X-Robots-Tag', 'noindex, nofollow');
    }

    /**
     * Digital Asset Links (/.well-known/assetlinks.json) untuk verifikasi TWA Android Google Play.
     */
    public function assetLinks(): JsonResponse
    {
        $sidikJari = config('services.twa_sha256_fingerprints', []);

        return response()->json([
            [
                'relation' => ['delegate_permission/common.handle_all_urls'],
                'target' => [
                    'namespace' => 'android_app',
                    'package_name' => 'id.sahaja.siswa',
                    'sha256_cert_fingerprints' => is_array($sidikJari) ? $sidikJari : [],
                ],
            ],
            [
                'relation' => ['delegate_permission/common.handle_all_urls'],
                'target' => [
                    'namespace' => 'android_app',
                    'package_name' => 'id.sahaja.pendamping',
                    'sha256_cert_fingerprints' => is_array($sidikJari) ? $sidikJari : [],
                ],
            ],
        ]);
    }
}
