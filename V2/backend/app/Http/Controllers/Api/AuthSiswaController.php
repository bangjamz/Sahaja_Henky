<?php

namespace App\Http\Controllers\Api;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/**
 * Autentikasi siswa berbasis Kode Aktivasi 6 karakter (tanpa email/HP anak),
 * dilanjutkan masuk ulang memakai Nama Samaran dan PIN 4 digit, serta Reset PIN oleh staf.
 */
class AuthSiswaController extends Controller
{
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
                'pesan' => 'Nama samaran atau PIN 4 digit belum cocok. Jika lupa PIN, minta guru/fasilitator untuk reset PIN.',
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
                'status' => $student->status,
            ],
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
