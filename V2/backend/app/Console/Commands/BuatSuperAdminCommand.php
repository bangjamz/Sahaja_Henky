<?php

namespace App\Console\Commands;

use App\Enums\Role;
use App\Enums\ScopeType;
use App\Models\RoleAssignment;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class BuatSuperAdminCommand extends Command
{
    protected $signature = 'sahaja:buat-super-admin
        {--email= : Alamat email Super Admin}
        {--name= : Nama lengkap Super Admin}
        {--password= : Kata sandi (minimal 10 karakter)}';

    protected $description = 'Membuat atau memperbarui akun Super Admin SAHAJA dengan cakupan platform';

    public function handle(): int
    {
        $email = strtolower(trim((string) $this->option('email')));
        $name = trim((string) $this->option('name'));
        $password = (string) $this->option('password');

        if ($email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('Email wajib valid.');

            return self::FAILURE;
        }

        if ($name === '') {
            $name = 'Super Admin SAHAJA';
        }

        if (strlen($password) < 10) {
            $this->error('Kata sandi minimal 10 karakter.');

            return self::FAILURE;
        }

        $user = DB::transaction(function () use ($email, $name, $password): User {
            $user = User::query()->updateOrCreate(
                ['email' => $email],
                [
                    'name' => $name,
                    'password' => Hash::make($password),
                    'email_verified_at' => now(),
                ],
            );

            $sudahAda = RoleAssignment::query()
                ->where('user_id', $user->id)
                ->where('role', Role::SuperAdmin)
                ->where('scope_type', ScopeType::Platform)
                ->whereNull('revoked_at')
                ->exists();

            if (! $sudahAda) {
                RoleAssignment::query()->create([
                    'user_id' => $user->id,
                    'role' => Role::SuperAdmin,
                    'scope_type' => ScopeType::Platform,
                    'scope_id' => null,
                    'granted_by' => $user->id,
                    'granted_at' => now(),
                ]);
            }

            DB::table('audit_log')->insert([
                'user_id' => $user->id,
                'action' => 'super_admin.provisioned',
                'target' => 'user:'.$user->id,
                'created_at' => now(),
            ]);

            return $user;
        });

        $this->info('Akun Super Admin aktif untuk '.$user->email.' (ID '.$user->id.').');

        return self::SUCCESS;
    }
}
