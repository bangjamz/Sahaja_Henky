<?php

use App\Enums\Role;
use App\Enums\ScopeType;
use App\Models\ParentConsent;
use App\Models\Student;
use Laravel\Sanctum\Sanctum;

it('memulihkan tanggal L02 setelah verifikasi manual tanpa membuat persetujuan siswa', function () {
    $s = Student::factory()->create();
    $s->schoolClass->cohort->update(['arm' => 'experiment', 'status' => 'active']);
    $s->schoolClass->forceFill(['research_stage' => 'pretest'])->save();
    $path = '/api/staf/keputusan/'.$s->id;
    $choice = ['choice' => 'verify'];
    Sanctum::actingAs(stafDenganPeran(Role::Facilitator, ScopeType::SchoolClass, $s->class_id));
    $this->postJson($path, $choice)->assertForbidden();
    Sanctum::actingAs(stafDenganPeran(Role::ResearcherPii, ScopeType::SchoolClass, $s->class_id));
    $this->postJson($path, $choice)->assertUnprocessable();
    $when = now()->subDays(3)->startOfSecond();
    ParentConsent::create(['student_id' => $s->id, 'consent_code' => 'L02-CONTOH', 'parent_name_enc' => 'Wali Rekaan', 'student_name_enc' => 'Siswa Rekaan', 'parent_email_enc' => 'wali@example.invalid', 'relation' => 'wali', 'school_name' => 'SMP Rekaan', 'class_name' => 'Contoh', 'agreed_at' => $when]);
    expect($s->refresh()->parent_consent_at)->toBeNull();
    $this->postJson($path, $choice)->assertOk();
    $this->postJson($path, $choice)->assertConflict();
    $s->refresh();
    expect($s->parent_consent_at->equalTo($when))->toBeTrue()->and($s->verified_at)->not->toBeNull()->and($s->assent_at)->toBeNull()->and($s->activated_at)->toBeNull();
    Sanctum::actingAs($s);
    $this->getJson('/api/siswa/instrumen')->assertForbidden();
});
