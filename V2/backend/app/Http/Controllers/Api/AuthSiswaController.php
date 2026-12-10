<?php

namespace App\Http\Controllers\Api;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\ParentConsent;
use App\Models\Student;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

/**
 * Autentikasi siswa:
 * 1. Registrasi 1 Pintu ala EULA (Informed Consent orang tua + buat akun siswa sekaligus, kirim salinan ke email orang tua).
 * 2. Aktivasi via Kode 6 karakter (untuk siswa dari Bulk Import sekolah).
 * 3. Masuk ulang memakai Nama Samaran dan PIN 4 digit.
 * 4. Ubah profil/avatar, terbitkan Sertifikat Digital SAHAJA, serta Reset PIN oleh staf.
 */
class AuthSiswaController extends Controller
{
    public function daftar(Request $request): JsonResponse
    {
        $data = $request->validate([
            'parent_name' => ['required', 'string', 'min:3', 'max:120'],
            'relation' => ['required', 'string', 'in:ayah,ibu,wali'],
            'parent_email' => ['required', 'email', 'max:255'],
            'student_name' => ['required', 'string', 'min:3', 'max:120'],
            'school_name' => ['required', 'string', 'min:3', 'max:120'],
            'class_name' => ['required', 'string', 'min:1', 'max:60'],
            'pseudonym' => ['required', 'string', 'min:3', 'max:40'],
            'pin' => ['required', 'string', 'regex:/^[0-9]{4}$/'],
            'avatar' => ['nullable', 'string', 'max:40'],
            'agreed' => ['required', 'accepted'],
        ]);

        $pseudonym = trim((string) $data['pseudonym']);
        $bentrok = Student::query()
            ->whereRaw('LOWER(pseudonym) = ?', [strtolower($pseudonym)])
            ->exists();

        if ($bentrok) {
            return response()->json([
                'pesan' => 'Nama samaran sudah dipakai teman lain. Coba tambahkan angka atau kata lain.',
            ], 422);
        }

        $consentCode = 'L02-'.strtoupper(Str::random(10));
        $parentEmail = strtolower(trim((string) $data['parent_email']));

        [$student, $consent] = DB::transaction(function () use ($data, $request, $pseudonym, $consentCode, $parentEmail): array {
            $class = IzinOrangTuaController::siapkanKelasUntuk((string) $data['school_name'], (string) $data['class_name']);

            $urutan = Student::query()->count() + 1;
            $respCode = sprintf('SHJ-%04d', $urutan);
            while (Student::query()->where('resp_code', $respCode)->exists()) {
                $urutan++;
                $respCode = sprintf('SHJ-%04d', $urutan);
            }

            $student = Student::query()->create([
                'class_id' => $class->id,
                'resp_code' => $respCode,
                'pseudonym' => $pseudonym,
                'avatar' => $data['avatar'] ?? 'saja',
                'pin_hash' => Hash::make((string) $data['pin']),
                'status' => 'active',
                'parent_consent_at' => now(),
                'assent_at' => now(),
                'activated_at' => now(),
            ]);

            $consent = ParentConsent::query()->create([
                'student_id' => $student->id,
                'consent_code' => $consentCode,
                'parent_name_enc' => trim((string) $data['parent_name']),
                'parent_email_enc' => $parentEmail,
                'student_name_enc' => trim((string) $data['student_name']),
                'relation' => (string) $data['relation'],
                'school_name' => trim((string) $data['school_name']),
                'class_name' => trim((string) $data['class_name']),
                'ip_hash' => $request->ip() ? hash('sha256', (string) $request->ip()) : null,
                'agreed_at' => now(),
            ]);

            DB::table('audit_log')->insert([
                'user_id' => null,
                'action' => 'student.registered_with_consent',
                'target' => 'consent:'.$consentCode,
                'created_at' => now(),
            ]);

            return [$student, $consent];
        });

        $appUrl = rtrim((string) config('app.url', 'https://appsahaja.my.id'), '/');
        $cetakUrl = $appUrl.'/izin-orangtua/cetak/'.$consent->consent_code;

        // Kirim salinan bukti persetujuan ke email orang tua (fail-safe agar tidak menggagalkan registrasi).
        try {
            $body = "Halo Bapak/Ibu {$data['parent_name']},\n\n"
                ."Terima kasih telah menyetujui keikutsertaan {$data['student_name']} ({$data['school_name']}, Kelas {$data['class_name']}) dalam program belajar kesehatan remaja SAHAJA.\n\n"
                ."Nomor Bukti Persetujuan: {$consent->consent_code}\n"
                ."Nama Samaran Akun Anak: {$student->pseudonym}\n"
                ."Tautan Cetak atau Simpan PDF Bukti Persetujuan:\n{$cetakUrl}\n\n"
                ."Jika Bapak/Ibu tidak merasa memberikan persetujuan ini, silakan balas email ini agar kami segera menonaktifkan akun tersebut.\n\n"
                ."Salam hangat,\nTim SAHAJA";

            Mail::raw($body, function ($message) use ($parentEmail): void {
                $message->to($parentEmail)->subject('Salinan Bukti Persetujuan Orang Tua SAHAJA');
            });
        } catch (\Throwable $e) {
            Log::warning('Gagal mengirim salinan email consent orang tua: '.$e->getMessage());
        }

        $token = $student->createToken('siswa-pwa')->plainTextToken;

        return response()->json([
            'token' => $token,
            'consent_code' => $consent->consent_code,
            'tautan_cetak_bukti' => $cetakUrl,
            'siswa' => [
                'id' => $student->id,
                'resp_code' => $student->resp_code,
                'pseudonym' => $student->pseudonym,
                'avatar' => $student->avatar,
                'status' => $student->status,
            ],
        ], 201);
    }

    public function aktivasi(Request $request): JsonResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'min:6', 'max:12'],
            'pseudonym' => ['required', 'string', 'min:3', 'max:40'],
            'pin' => ['required', 'string', 'regex:/^[0-9]{4}$/'],
            'avatar' => ['nullable', 'string', 'max:40'],
        ]);

        $normalizedCode = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string) $data['code']) ?? '');
        $codeHash = hash('sha256', $normalizedCode);

        $record = DB::table('activation_codes')
            ->where('code_hash', $codeHash)
            ->whereNull('used_at')
            ->first();

        if (! $record || Carbon::parse((string) $record->expires_at)->isPast()) {
            return response()->json([
                'pesan' => 'Kode aktivasi tidak ditemukan, sudah terpakai, atau kedaluwarsa.',
            ], 422);
        }

        $pseudonym = trim((string) $data['pseudonym']);

        $bentrok = Student::query()
            ->whereRaw('LOWER(pseudonym) = ?', [strtolower($pseudonym)])
            ->where('id', '!=', (int) $record->student_id)
            ->exists();

        if ($bentrok) {
            return response()->json([
                'pesan' => 'Nama samaran sudah dipakai teman lain. Coba tambahkan angka atau kata lain.',
            ], 422);
        }

        /** @var Student $student */
        $student = Student::query()->findOrFail((int) $record->student_id);

        DB::transaction(function () use ($student, $pseudonym, $data, $codeHash): void {
            $student->update([
                'pseudonym' => $pseudonym,
                'avatar' => $data['avatar'] ?? 'saja',
                'pin_hash' => Hash::make((string) $data['pin']),
                'status' => 'active',
                'assent_at' => $student->assent_at ?? now(),
                'activated_at' => now(),
            ]);

            DB::table('activation_codes')
                ->where('code_hash', $codeHash)
                ->update(['used_at' => now()]);
        });

        $token = $student->createToken('siswa-pwa')->plainTextToken;

        return response()->json([
            'token' => $token,
            'siswa' => [
                'id' => $student->id,
                'resp_code' => $student->resp_code,
                'pseudonym' => $student->pseudonym,
                'avatar' => $student->avatar,
                'status' => $student->status,
            ],
        ], 201);
    }

    public function masuk(Request $request): JsonResponse
    {
        $data = $request->validate([
            'pseudonym' => ['required', 'string', 'min:3', 'max:40'],
            'pin' => ['required', 'string', 'regex:/^[0-9]{4}$/'],
        ]);

        /** @var Student|null $student */
        $student = Student::query()
            ->whereRaw('LOWER(pseudonym) = ?', [strtolower(trim((string) $data['pseudonym']))])
            ->where('status', 'active')
            ->first();

        if (! $student || ! $student->pin_hash || ! Hash::check((string) $data['pin'], $student->pin_hash)) {
            return response()->json([
                'pesan' => 'Nama samaran atau PIN 4 digit belum cocok. Jika lupa PIN, minta guru atau fasilitator untuk reset PIN.',
            ], 422);
        }

        $token = $student->createToken('siswa-pwa')->plainTextToken;

        return response()->json([
            'token' => $token,
            'siswa' => [
                'id' => $student->id,
                'resp_code' => $student->resp_code,
                'pseudonym' => $student->pseudonym,
                'avatar' => $student->avatar,
                'avatar_photo_data' => $student->avatar_photo_data,
                'certificate_code' => $student->certificate_code,
                'status' => $student->status,
            ],
        ]);
    }

    public function perbaruiProfil(Request $request): JsonResponse
    {
        /** @var Student $student */
        $student = $request->user();

        $data = $request->validate([
            'pseudonym' => ['nullable', 'string', 'min:3', 'max:40'],
            'avatar' => ['nullable', 'string', 'max:40'],
            'avatar_photo_data' => ['nullable', 'string', 'max:350000'],
            'hapus_foto' => ['nullable', 'boolean'],
            'pin_baru' => ['nullable', 'string', 'regex:/^[0-9]{4}$/'],
        ]);

        $updates = [];

        if (isset($data['pseudonym']) && trim((string) $data['pseudonym']) !== '') {
            $baru = trim((string) $data['pseudonym']);
            $bentrok = Student::query()
                ->whereRaw('LOWER(pseudonym) = ?', [strtolower($baru)])
                ->where('id', '!=', $student->id)
                ->exists();
            if ($bentrok) {
                return response()->json(['pesan' => 'Nama samaran sudah dipakai teman lain.'], 422);
            }
            $updates['pseudonym'] = $baru;
        }

        if (isset($data['avatar'])) {
            $updates['avatar'] = (string) $data['avatar'];
        }

        if (! empty($data['hapus_foto'])) {
            $updates['avatar_photo_data'] = null;
        } elseif (isset($data['avatar_photo_data']) && str_starts_with((string) $data['avatar_photo_data'], 'data:image/')) {
            $updates['avatar_photo_data'] = (string) $data['avatar_photo_data'];
        }

        if (isset($data['pin_baru'])) {
            $updates['pin_hash'] = Hash::make((string) $data['pin_baru']);
        }

        if ($updates !== []) {
            $student->update($updates);
        }

        return response()->json([
            'pesan' => 'Profil berhasil diperbarui.',
            'siswa' => [
                'id' => $student->id,
                'resp_code' => $student->resp_code,
                'pseudonym' => $student->pseudonym,
                'avatar' => $student->avatar,
                'avatar_photo_data' => $student->avatar_photo_data,
                'certificate_code' => $student->certificate_code,
            ],
        ]);
    }

    public function terbitkanSertifikat(Request $request): JsonResponse
    {
        /** @var Student $student */
        $student = $request->user();

        if (! $student->certificate_code) {
            $kode = 'SHJ-CERT-2026-'.strtoupper(Str::random(6));
            $student->update([
                'certificate_code' => $kode,
                'certificate_issued_at' => now(),
            ]);
        }

        $appUrl = rtrim((string) config('app.url', 'https://appsahaja.my.id'), '/');

        return response()->json([
            'certificate_code' => $student->certificate_code,
            'issued_at' => $student->certificate_issued_at?->toIso8601String(),
            'tautan_sertifikat' => $appUrl.'/sertifikat/'.$student->certificate_code,
        ]);
    }

    public function resetPin(Request $request, Student $student): JsonResponse
    {
        /** @var User|null $user */
        $user = $request->user();
        if (! $user instanceof User) {
            abort(403);
        }

        $boleh = $user->roleAssignments()
            ->active()
            ->whereIn('role', [
                Role::SuperAdmin->value,
                Role::ProgramAdmin->value,
                Role::Researcher->value,
                Role::ResearcherPii->value,
                Role::SchoolAdmin->value,
                Role::Facilitator->value,
            ])
            ->exists();

        if (! $boleh) {
            abort(403, 'Tidak berwenang mereset PIN siswa.');
        }

        $plainCode = self::buatKodeEnamKarakter();

        DB::transaction(function () use ($student, $user, $plainCode): void {
            $student->tokens()->delete();
            $student->update(['pin_hash' => null]);

            DB::table('activation_codes')->insert([
                'code_hash' => hash('sha256', $plainCode),
                'student_id' => $student->id,
                'expires_at' => now()->addDays(7),
                'used_at' => null,
            ]);

            DB::table('audit_log')->insert([
                'user_id' => $user->id,
                'action' => 'student.reset_pin',
                'target' => 'student:'.$student->resp_code,
                'created_at' => now(),
            ]);
        });

        return response()->json([
            'resp_code' => $student->resp_code,
            'kode_aktivasi_baru' => $plainCode,
            'berlaku_hingga' => now()->addDays(7)->toIso8601String(),
        ]);
    }

    public static function buatKodeEnamKarakter(): string
    {
        // Tanpa 0, O, 1, I agar mudah dibaca siswa di kertas/layar.
        $alfabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        $hasil = '';
        for ($i = 0; $i < 6; $i++) {
            $hasil .= $alfabet[random_int(0, strlen($alfabet) - 1)];
        }

        return $hasil;
    }
}
