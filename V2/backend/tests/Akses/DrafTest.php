<?php

use App\Enums\Role;
use App\Enums\ScopeType;
use App\Models\Student;
use App\Models\StudentIdentity;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;

it('memisahkan draf, memeriksa versi dan menghapus saat kirim', function () {
    $s = Student::factory()->create();
    $s->schoolClass->cohort->update(['arm' => 'control', 'status' => 'active']);
    config(['riset.kelas' => [$s->class_id => 'pretest']]);
    $url = '/api/siswa/draf';
    $read = '/api/siswa/instrumen';
    $this->postJson($url, [])->assertUnauthorized();
    Sanctum::actingAs($s);
    $d = ['phase' => 'pretest', 'version' => '1.2', 'client_id' => (string) Str::uuid(), 'revision' => (string) Str::uuid(), 'base' => null, 'answers' => array_fill(0, 49, null), 'pos' => 8, 'marks' => [2], 'comments' => []];
    $d['answers'][10] = [1, 2];
    $this->postJson($url, $d)->assertForbidden();
    $s->forceFill(['verified_at' => now(), 'parent_consent_at' => now(), 'assent_at' => now(), 'activated_at' => now()])->save();
    $this->postJson($url, ['pos' => 49] + $d)->assertUnprocessable();
    $this->postJson($url, ['phase' => 'posttest'] + $d)->assertConflict();
    $this->postJson($url, $d)->assertOk();
    $this->postJson($url, $d)->assertOk();
    $this->postJson($url, ['revision' => (string) Str::uuid()] + $d)->assertConflict();
    $this->getJson($read)->assertJsonPath('draft.pos', 8)->assertJsonPath('draft.answers.10', [1, 2]);
    expect(DB::table('instrument_drafts')->value('ciphertext'))->not->toContain($d['client_id']);
    $other = Student::factory()->create(['class_id' => $s->class_id]);
    $other->forceFill(['verified_at' => now(), 'parent_consent_at' => now(), 'assent_at' => now(), 'activated_at' => now()])->save();
    Sanctum::actingAs($other);
    $this->getJson($read)->assertJsonPath('draft', null);
    Sanctum::actingAs($s);
    $this->postJson($read, $d)->assertCreated();
    $this->assertDatabaseCount('instrument_drafts', 0);
    $this->postJson($url, $d)->assertConflict();
});
it('membatasi koreksi identitas pada peneliti berizin di kelas siswa', function () {
    $s = Student::factory()->create();
    $url = '/api/staf/siswa/'.$s->id.'/identitas';
    $d = ['name' => 'Siswa Rekaan', 'confirmed' => true];
    Sanctum::actingAs(stafDenganPeran(Role::Facilitator, ScopeType::SchoolClass, $s->class_id));
    $this->postJson($url, $d)->assertForbidden();
    Sanctum::actingAs(stafDenganPeran(Role::ResearcherPii, ScopeType::SchoolClass, $s->class_id));
    $this->postJson($url, [])->assertUnprocessable();
    $this->postJson($url, $d)->assertExactJson(['ok' => true]);
    expect(StudentIdentity::findOrFail($s->id)->real_name_enc)->toBe($d['name']);
    $this->assertDatabaseHas('audit_log', ['action' => 'student.correct_name']);
});
