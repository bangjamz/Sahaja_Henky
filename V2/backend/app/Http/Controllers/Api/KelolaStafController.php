<?php

namespace App\Http\Controllers\Api;

use App\Enums\Role;
use App\Enums\ScopeType;
use App\Http\Controllers\Controller;
use App\Models\RoleAssignment;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * Pengelolaan akun staf (Super Admin dan Program Admin).
 * Akun staf tidak bisa didaftarkan publik secara bebas demi perlindungan data penelitian anak.
 */
class KelolaStafController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $this->pastikanAdmin($request);

        $daftar = User::query()
            ->with(['roleAssignments' => fn ($q) => $q->whereNull('revoked_at')])
            ->orderBy('id')
            ->get()
            ->map(fn (User $u): array => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'created_at' => $u->created_at?->toIso8601String(),
                'roles' => $u->roleAssignments->map(fn (RoleAssignment $r): array => [
                    'id' => $r->id,
                    'role' => $r->role->value,
                    'scope_type' => $r->scope_type->value,
                    'scope_id' => $r->scope_id,
                    'granted_at' => $r->granted_at?->toIso8601String(),
                ])->values()->all(),
            ])
            ->values()
            ->all();

        return response()->json(['staf' => $daftar]);
    }

    public function store(Request $request): JsonResponse
    {
        $admin = $this->pastikanAdmin($request);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'role' => ['required', Rule::enum(Role::class)],
            'scope_type' => ['required', Rule::enum(ScopeType::class)],
            'scope_id' => ['nullable', 'integer', 'min:1'],
            'password' => ['nullable', 'string', 'min:10', 'max:200'],
        ]);

        // Hanya SuperAdmin yang boleh menetapkan peran SuperAdmin lain.
        if ((string) $data['role'] === Role::SuperAdmin->value && ! $this->adalahSuperAdmin($admin)) {
            abort(403, 'Hanya Super Admin yang dapat menetapkan peran Super Admin.');
        }

        $email = strtolower(trim((string) $data['email']));
        $generatedPassword = isset($data['password']) && is_string($data['password']) && $data['password'] !== ''
            ? $data['password']
            : Str::password(14, true, true, false, false);

        [$user, $assignment, $baruDibuat] = DB::transaction(function () use ($admin, $data, $email, $generatedPassword): array {
            /** @var User|null $existing */
            $existing = User::query()->whereRaw('LOWER(email) = ?', [$email])->first();
            $baru = $existing === null;

            if ($existing === null) {
                $user = User::query()->create([
                    'name' => trim((string) $data['name']),
                    'email' => $email,
                    'password' => Hash::make($generatedPassword),
                    'email_verified_at' => now(),
                ]);
            } else {
                $user = $existing;
            }

            $assignment = RoleAssignment::query()->create([
                'user_id' => $user->id,
                'role' => Role::from((string) $data['role']),
                'scope_type' => ScopeType::from((string) $data['scope_type']),
                'scope_id' => $data['scope_id'] ?? null,
                'granted_by' => $admin->id,
                'granted_at' => now(),
            ]);

            DB::table('audit_log')->insert([
                'user_id' => $admin->id,
                'action' => 'staf.role_granted',
                'target' => 'user:'.$user->id.':'.$assignment->role->value,
                'created_at' => now(),
            ]);

            return [$user, $assignment, $baru];
        });

        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role_assignment_id' => $assignment->id,
            'role' => $assignment->role->value,
            'akun_baru' => $baruDibuat,
            'sandi_sementara' => $baruDibuat ? $generatedPassword : null,
        ], 201);
    }

    public function revokeRole(Request $request, User $user, RoleAssignment $assignment): JsonResponse
    {
        $admin = $this->pastikanAdmin($request);

        if ($assignment->user_id !== $user->id) {
            abort(404);
        }

        if ($user->id === $admin->id && $assignment->role === Role::SuperAdmin) {
            return response()->json([
                'pesan' => 'Super Admin tidak dapat mencabut perannya sendiri.',
            ], 422);
        }

        $assignment->update(['revoked_at' => now()]);

        DB::table('audit_log')->insert([
            'user_id' => $admin->id,
            'action' => 'staf.role_revoked',
            'target' => 'user:'.$user->id.':'.$assignment->role->value,
            'created_at' => now(),
        ]);

        return response()->json(['status' => 'dicabut']);
    }

    private function pastikanAdmin(Request $request): User
    {
        /** @var User|null $user */
        $user = $request->user();
        if (! $user instanceof User) {
            abort(403);
        }

        $boleh = $user->roleAssignments()
            ->active()
            ->whereIn('role', [Role::SuperAdmin->value, Role::ProgramAdmin->value])
            ->exists();

        if (! $boleh) {
            abort(403, 'Hanya Super Admin atau Admin Program yang dapat mengelola staf.');
        }

        return $user;
    }

    private function adalahSuperAdmin(User $user): bool
    {
        return $user->roleAssignments()
            ->active()
            ->where('role', Role::SuperAdmin->value)
            ->exists();
    }
}
