<?php

use App\Enums\Role;
use App\Enums\ScopeType;
use App\Models\ForumPost;
use App\Models\SchoolClass;
use App\Models\Student;
use Laravel\Sanctum\Sanctum;

// Uji akses endpoint operasional siswa (S1) dan moderasi staf (S2).

it('mengizinkan siswa mengirim perasaan, meminta bicara guru, dan mengirim posting forum pra-moderasi', function () {
    $kelas = SchoolClass::factory()->create();
    $siswa = Student::factory()->for($kelas, 'schoolClass')->create();
    Sanctum::actingAs($siswa);

    $this->postJson('/api/siswa/perasaan', [
        'level' => 4,
        'tags' => ['Sekolah'],
        'client_id' => 'mood-uji-1',
    ])->assertCreated();

    $this->postJson('/api/siswa/bantuan')->assertCreated();

    // Nomor HP harus ditolak dengan 422.
    $this->postJson('/api/siswa/forum', [
        'body' => 'Hubungi aku di 081234567890 ya',
        'client_id' => 'forum-uji-blokir',
    ])->assertStatus(422);

    $this->postJson('/api/siswa/forum', [
        'body' => '[CONTOH] Menurutku menolak sopan itu penting.',
        'client_id' => 'forum-uji-1',
    ])->assertCreated()->assertJsonPath('data.status', 'pending');
});

it('membatasi moderasi forum hanya untuk fasilitator kelas terkait', function () {
    $kelas = SchoolClass::factory()->create();
    $kelasLain = SchoolClass::factory()->create();
    $siswa = Student::factory()->for($kelas, 'schoolClass')->create();

    $post = ForumPost::query()->create([
        'class_id' => $kelas->id,
        'student_id' => $siswa->id,
        'body' => '[CONTOH] Pesan untuk dimoderasi.',
        'status' => 'pending',
        'client_id' => 'forum-mod-1',
    ]);

    // Fasilitator kelas lain ditolak.
    Sanctum::actingAs(stafDenganPeran(Role::Facilitator, ScopeType::SchoolClass, $kelasLain->id));
    $this->getJson("/api/moderasi/{$kelas->id}")->assertForbidden();
    $this->postJson("/api/moderasi/post/{$post->id}", ['decision' => 'approved'])->assertForbidden();

    // Fasilitator kelas yang benar diizinkan.
    Sanctum::actingAs(stafDenganPeran(Role::Facilitator, ScopeType::SchoolClass, $kelas->id));
    $this->getJson("/api/moderasi/{$kelas->id}")->assertOk();
    $this->postJson("/api/moderasi/post/{$post->id}", ['decision' => 'approved'])
        ->assertOk()
        ->assertJsonPath('data.status', 'approved');
});
