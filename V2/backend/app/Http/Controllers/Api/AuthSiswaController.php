<?php

namespace App\Http\Controllers\Api;

use App\Domain\Akses\Akses;
use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\StudentIdentity;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthSiswaController extends Controller
{
    public function aktivasi(Request $request): JsonResponse
    {
        $data = $request->validate([
            'assent' => ['required', 'accepted'],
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
            $locked = Student::query()->lockForUpdate()->findOrFail($student->id);
            abort_unless($locked->parent_consent_at && in_array($locked->status, ['invited', 'active'], true), 403);
            abort_unless(DB::table('activation_codes')->where('code_hash', $codeHash)->whereNull('used_at')->where('expires_at', '>', now())->update(['used_at' => now()]) === 1, 409);
            $student->forceFill([
                'pseudonym' => $pseudonym,
                'avatar' => $data['avatar'] ?? 'saja',
                'pin_hash' => Hash::make((string) $data['pin']),
                'status' => 'active',
                'assent_at' => $student->assent_at ?? now(),
                'activated_at' => now(),
            ])->save();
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

    public function correctIdentity(Request $request, Student $student): JsonResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User && $student->schoolClass && Akses::punya($user, Role::ResearcherPii, $student->schoolClass), 403);
        abort_if($student->withdrawn_at !== null, 409);
        $data = $request->validate(['name' => 'required|string|min:2|max:120', 'confirmed' => 'accepted']);
        DB::transaction(function () use ($student, $user, $data) {
            DB::table('audit_log')->insert(['user_id' => $user->id, 'action' => 'student.correct_name', 'target' => 'student:'.$student->resp_code, 'created_at' => now()]);
            StudentIdentity::query()->updateOrCreate(['student_id' => $student->id], ['real_name_enc' => $data['name']]);
        });

        return response()->json(['ok' => true])->header('Cache-Control', 'no-store');
    }

    public function resetPin(Request $request, Student $student): JsonResponse
    {
        /** @var User|null $user */
        $user = $request->user();
        if (! $user instanceof User) {
            abort(403);
        }

        $boleh = $student->schoolClass && Akses::punya($user, Role::ResearcherPii, $student->schoolClass);
        if (! $boleh) {
            abort(403, 'Tidak berwenang mereset PIN siswa.');
        }

        abort_if($student->withdrawn_at || $student->status === 'withdrawn', 409);
        $plainCode = self::buatKodeEnamKarakter();

        DB::transaction(function () use ($student, $user, $plainCode): void {
            $student->tokens()->delete();
            DB::table('activation_codes')->where('student_id', $student->id)->whereNull('used_at')->update(['used_at' => now()]);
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
