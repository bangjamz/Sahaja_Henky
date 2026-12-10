<?php

namespace App\Http\Controllers\Api;

use App\Enums\Role;
use App\Http\Controllers\Controller;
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
 * Autentikasi staf (Super Admin, Peneliti, Fasilitator, Konselor, Admin Sekolah).
 * Mendukung masuk, keluar, profil aktif, ganti sandi, serta lupa dan reset sandi via SMTP.
 */
class AuthStafController extends Controller
{
    public function masuk(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'max:200'],
        ]);

        /** @var User|null $user */
        $user = User::query()
            ->whereRaw('LOWER(email) = ?', [strtolower(trim((string) $data['email']))])
            ->first();

        if (! $user || ! Hash::check((string) $data['password'], (string) $user->password)) {
            return response()->json([
                'pesan' => 'Email atau kata sandi tidak cocok.',
            ], 422);
        }

        $roles = $user->roleAssignments()
            ->active()
            ->get()
            ->map(fn ($r): array => [
                'id' => $r->id,
                'role' => $r->role->value,
                'scope_type' => $r->scope_type->value,
                'scope_id' => $r->scope_id,
            ])
            ->values()
            ->all();

        $token = $user->createToken('staf-web')->plainTextToken;

        DB::table('audit_log')->insert([
            'user_id' => $user->id,
            'action' => 'auth.staf_login',
            'target' => 'user:'.$user->id,
            'created_at' => now(),
        ]);

        return response()->json([
            'token' => $token,
            'pengguna' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $roles,
                'is_super_admin' => $this->punyaPeran($roles, Role::SuperAdmin->value),
                'is_researcher' => $this->punyaPeran($roles, Role::Researcher->value)
                    || $this->punyaPeran($roles, Role::ResearcherPii->value)
                    || $this->punyaPeran($roles, Role::SuperAdmin->value),
            ],
        ]);
    }

    public function saya(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $roles = $user->roleAssignments()
            ->active()
            ->get()
            ->map(fn ($r): array => [
                'id' => $r->id,
                'role' => $r->role->value,
                'scope_type' => $r->scope_type->value,
                'scope_id' => $r->scope_id,
            ])
            ->values()
            ->all();

        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'roles' => $roles,
            'is_super_admin' => $this->punyaPeran($roles, Role::SuperAdmin->value),
            'is_researcher' => $this->punyaPeran($roles, Role::Researcher->value)
                || $this->punyaPeran($roles, Role::ResearcherPii->value)
                || $this->punyaPeran($roles, Role::SuperAdmin->value),
        ]);
    }

    public function keluar(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $user->currentAccessToken()->delete();

        return response()->json(['status' => 'keluar']);
    }

    public function gantiSandi(Request $request): JsonResponse
    {
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:10', 'max:200', 'confirmed'],
        ]);

        /** @var User $user */
        $user = $request->user();

        if (! Hash::check((string) $data['current_password'], (string) $user->password)) {
            return response()->json([
                'pesan' => 'Kata sandi saat ini tidak sesuai.',
            ], 422);
        }

        $user->update([
            'password' => Hash::make((string) $data['password']),
        ]);

        DB::table('audit_log')->insert([
            'user_id' => $user->id,
            'action' => 'auth.staf_change_password',
            'target' => 'user:'.$user->id,
            'created_at' => now(),
        ]);

        return response()->json(['pesan' => 'Kata sandi berhasil diperbarui.']);
    }

    public function lupaSandi(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email', 'max:255'],
        ]);

        $email = strtolower(trim((string) $data['email']));

        /** @var User|null $user */
        $user = User::query()->whereRaw('LOWER(email) = ?', [$email])->first();

        if ($user) {
            $plainToken = Str::random(64);

            DB::table('password_reset_tokens')->updateOrInsert(
                ['email' => $email],
                [
                    'token' => hash('sha256', $plainToken),
                    'created_at' => now(),
                ],
            );

            $appUrl = rtrim((string) config('app.url', 'https://appsahaja.my.id'), '/');
            $resetLink = $appUrl.'/pendamping/reset-sandi?token='.$plainToken.'&email='.urlencode($email);

            $body = "Halo {$user->name},\n\n"
                ."Kami menerima permintaan pengaturan ulang kata sandi akun SAHAJA Pendamping Anda.\n"
                ."Silakan buka tautan berikut (berlaku 60 menit):\n\n"
                .$resetLink."\n\n"
                ."Jika Anda tidak merasa meminta pengaturan ulang kata sandi, abaikan email ini.\n\n"
                ."Salam,\nTim SAHAJA";

            try {
                Mail::raw($body, function ($message) use ($email): void {
                    $message->to($email)->subject('Pengaturan Ulang Kata Sandi SAHAJA');
                });
            } catch (\Throwable $e) {
                Log::warning('Gagal mengirim email reset sandi SAHAJA: '.$e->getMessage());
            }

            DB::table('audit_log')->insert([
                'user_id' => $user->id,
                'action' => 'auth.staf_forgot_password',
                'target' => 'user:'.$user->id,
                'created_at' => now(),
            ]);
        }

        // Jawaban seragam untuk mencegah enumerasi akun email.
        return response()->json([
            'pesan' => 'Jika email terdaftar, tautan pengaturan ulang kata sandi telah dikirimkan ke kotak masuk Anda.',
        ]);
    }

    public function resetSandi(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'token' => ['required', 'string', 'min:32', 'max:128'],
            'password' => ['required', 'string', 'min:10', 'max:200', 'confirmed'],
        ]);

        $email = strtolower(trim((string) $data['email']));

        $record = DB::table('password_reset_tokens')->where('email', $email)->first();

        if (! $record) {
            return response()->json(['pesan' => 'Tautan reset tidak valid atau sudah kedaluwarsa.'], 422);
        }

        $createdAt = Carbon::parse((string) $record->created_at);
        $validHash = hash_equals((string) $record->token, hash('sha256', (string) $data['token']));

        if (! $validHash || $createdAt->lt(now()->subMinutes(60))) {
            return response()->json(['pesan' => 'Tautan reset tidak valid atau sudah kedaluwarsa.'], 422);
        }

        /** @var User|null $user */
        $user = User::query()->whereRaw('LOWER(email) = ?', [$email])->first();
        if (! $user) {
            return response()->json(['pesan' => 'Akun tidak ditemukan.'], 404);
        }

        DB::transaction(function () use ($user, $email, $data): void {
            $user->update(['password' => Hash::make((string) $data['password'])]);
            $user->tokens()->delete();
            DB::table('password_reset_tokens')->where('email', $email)->delete();
            DB::table('audit_log')->insert([
                'user_id' => $user->id,
                'action' => 'auth.staf_reset_password',
                'target' => 'user:'.$user->id,
                'created_at' => now(),
            ]);
        });

        return response()->json([
            'pesan' => 'Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru Anda.',
        ]);
    }

    /**
     * @param  list<array{id: int, role: string, scope_type: string, scope_id: int|null}>  $roles
     */
    private function punyaPeran(array $roles, string $target): bool
    {
        foreach ($roles as $r) {
            if ($r['role'] === $target) {
                return true;
            }
        }

        return false;
    }
}
