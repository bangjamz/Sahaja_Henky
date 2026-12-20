<?php

use App\Enums\Role;
use App\Enums\ScopeType;
use App\Models\RoleAssignment;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

it('mengizinkan staf masuk, melihat profil, ganti sandi, dan reset sandi', function (): void {
    Mail::fake();

    $admin = User::factory()->create([
        'email' => 'admin@appsahaja.my.id',
        'password' => Hash::make('SandiRahasia123!'),
    ]);

    RoleAssignment::query()->create([
        'user_id' => $admin->id,
        'role' => Role::SuperAdmin,
        'scope_type' => ScopeType::Platform,
        'scope_id' => null,
        'granted_by' => $admin->id,
        'granted_at' => now(),
    ]);

    $login = $this->postJson('/api/auth/masuk', [
        'email' => 'admin@appsahaja.my.id',
        'password' => 'SandiRahasia123!',
    ])->assertOk();

    $token = (string) $login->json('token');
    expect($login->json('pengguna.is_super_admin'))->toBeTrue();

    $this->withToken($token)
        ->getJson('/api/auth/saya')
        ->assertOk()
        ->assertJsonPath('email', 'admin@appsahaja.my.id');

    $this->withToken($token)
        ->postJson('/api/auth/ganti-sandi', [
            'current_password' => 'SandiRahasia123!',
            'password' => 'SandiBaruKuat99!',
            'password_confirmation' => 'SandiBaruKuat99!',
        ])
        ->assertOk();

    $this->postJson('/api/auth/lupa-sandi', [
        'email' => 'admin@appsahaja.my.id',
    ])->assertOk();

    expect(DB::table('password_reset_tokens')->where('email', 'admin@appsahaja.my.id')->exists())->toBeTrue();
});

it('membatasi pengelolaan staf hanya untuk Super Admin atau Admin Program', function (): void {
    $superAdmin = User::factory()->create();
    RoleAssignment::query()->create([
        'user_id' => $superAdmin->id,
        'role' => Role::SuperAdmin,
        'scope_type' => ScopeType::Platform,
        'scope_id' => null,
        'granted_by' => $superAdmin->id,
        'granted_at' => now(),
    ]);

    $fasilitator = User::factory()->create();
    RoleAssignment::query()->create([
        'user_id' => $fasilitator->id,
        'role' => Role::Facilitator,
        'scope_type' => ScopeType::SchoolClass,
        'scope_id' => 1,
        'granted_by' => $superAdmin->id,
        'granted_at' => now(),
    ]);

    // Fasilitator ditolak 403.
    $this->actingAs($fasilitator, 'sanctum')
        ->getJson('/api/staf')
        ->assertForbidden();

    // Super Admin berhasil menambah peneliti.
    $this->actingAs($superAdmin, 'sanctum')
        ->postJson('/api/staf', [
            'name' => 'dr. Henky Yoga Prasetya',
            'email' => 'henky@appsahaja.my.id',
            'role' => Role::ResearcherPii->value,
            'scope_type' => ScopeType::Platform->value,
        ])
        ->assertCreated()
        ->assertJsonPath('email', 'henky@appsahaja.my.id')
        ->assertJsonPath('akun_baru', true);
});

it('mencatat izin orang tua digital L02, menerbitkan kode aktivasi, dan mengaktifkan akun siswa', function (): void {
    $kelas = SchoolClass::factory()->create(['name' => '8A']);
    $kelas->school->update(['name' => 'SMPN 1 Pati']);
    $kelas->cohort->update(['status' => 'active']);
    config(['riset.kelas' => [$kelas->id => 'pretest']]);
    $consent = $this->postJson('/api/izin-orangtua', [
        'parent_name' => 'Ibu Siti Aminah',
        'relation' => 'ibu',
        'parent_email' => 'siti.aminah@contoh.id',
        'student_name' => 'Andi Pratama',
        'school_name' => 'SMPN 1 Pati',
        'class_name' => '8A',
        'agreed' => true,
    ])->assertCreated();

    $kode = (string) $consent->json('kode_aktivasi');
    $consentCode = (string) $consent->json('consent_code');
    expect(strlen($kode))->toBe(6);

    // Halaman cetak bukti L02 dapat dibuka dengan header noindex.
    $this->get('/izin-orangtua/cetak/'.$consentCode)
        ->assertOk()
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow');

    // Siswa langsung aktif menggunakan kode 6 karakter.
    $aktivasi = $this->postJson('/api/siswa/aktivasi', [
        'code' => $kode, 'assent' => true,
        'pseudonym' => 'BintangPesisir',
        'pin' => '2468',
        'avatar' => 'saja',
    ])->assertCreated();

    $tokenSiswa = (string) $aktivasi->json('token');
    expect($aktivasi->json('siswa.status'))->toBe('active');

    // Siswa bisa masuk ulang dengan Nama Samaran + PIN 4 digit.
    $this->postJson('/api/siswa/masuk', [
        'pseudonym' => 'BintangPesisir',
        'pin' => '2468',
    ])->assertOk();

    // Siswa tidak boleh mengakses endpoint staf.
    $this->withToken($tokenSiswa)
        ->getJson('/api/staf/izin-orangtua')
        ->assertForbidden();

    // Peneliti dapat melihat daftar izin orang tua dan mereset PIN siswa.
    $peneliti = User::factory()->create();
    RoleAssignment::query()->create([
        'user_id' => $peneliti->id,
        'role' => Role::ResearcherPii,
        'scope_type' => ScopeType::Platform,
        'scope_id' => null,
        'granted_by' => $peneliti->id,
        'granted_at' => now(),
    ]);

    $this->actingAs($peneliti, 'sanctum')
        ->getJson('/api/staf/izin-orangtua')
        ->assertOk()
        ->assertJsonPath('total', 1)
        ->assertJsonPath('daftar.0.parent_name', 'Ibu Siti Aminah');

    /** @var Student $siswa */
    $siswa = Student::query()->firstOrFail();
    $this->actingAs($peneliti, 'sanctum')
        ->postJson('/api/staf/siswa/'.$siswa->id.'/reset-pin')
        ->assertOk()
        ->assertJsonStructure(['resp_code', 'kode_aktivasi_baru', 'berlaku_hingga']);
});
