<?php

use App\Domain\Riset\SkoringInstrumen;
use App\Enums\Role;
use App\Enums\ScopeType;
use App\Models\FidelityRecord;
use App\Models\InstrumentSubmission;
use App\Models\Student;
use App\Models\UsabilitySurvey;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;

it('menyamakan posisi dan menjaga butir yang dilewati', function () {
    $k = SkoringInstrumen::KUNCI_STDKQ;
    expect(SkoringInstrumen::skorPengetahuan(array_values($k))['total'])->toBe(27);
    $k[2] = null;
    expect(SkoringInstrumen::skorPengetahuan($k)['total'])->toBeNull();
    expect(SkoringInstrumen::skorSikap([null, 1, 1, 1, 1, 1, 1, 1, 1, 1])['category'])->toBeNull();
    expect(fn () => SkoringInstrumen::skorPengetahuan([1, 2]))->toThrow(InvalidArgumentException::class);
});
it('mengunci kelas, persetujuan, tahap, isi dan pengiriman ulang', function () {
    $s = Student::factory()->create();
    $s->schoolClass->cohort->update(['arm' => 'control', 'status' => 'active']);
    Sanctum::actingAs($s);
    $url = '/api/siswa/instrumen';
    $this->getJson($url)->assertForbidden();
    config(['riset.kelas' => [$s->class_id => 'pretest']]);
    $this->getJson($url)->assertForbidden();
    $s->forceFill(['verified_at' => now(), 'parent_consent_at' => now(), 'assent_at' => now(), 'activated_at' => now()])->save();
    $this->getJson($url)->assertOk()->assertJsonCount(49, 'items');
    $this->getJson('/api/konten/sesi/1')->assertForbidden();
    $d = ['client_id' => (string) Str::uuid(), 'version' => '1.2', 'phase' => 'pretest', 'answers' => array_fill(0, 49, 1)];
    $this->postJson($url, $d)->assertUnprocessable();
    $d['answers'][10] = [1, 2];
    $d['answers'][12] = null;
    $this->postJson($url, $d)->assertCreated()->assertExactJson(['receipt' => $d['client_id']]);
    $this->postJson($url, $d)->assertOk();
    $d['client_id'] = (string) Str::uuid();
    $this->postJson($url, $d)->assertConflict();
    expect(InstrumentSubmission::count())->toBe(1);
    expect(InstrumentSubmission::first()->stdkq_total)->toBeNull();
    config(['riset.kelas' => [$s->class_id => 'sus']]);
    $this->getJson($url)->assertForbidden();
});

it('membatasi permintaan bantuan pada konselor kelas dan mencatat penanganan', function () {
    $s = Student::factory()->create();
    Sanctum::actingAs($s);
    $id = $this->postJson('/api/siswa/bantuan')->assertCreated()->json('data.id');
    $this->postJson('/api/siswa/bantuan')->assertOk()->assertJsonPath('data.id', $id);
    $url = '/api/staf/bantuan/'.$s->class_id;
    Sanctum::actingAs(stafDenganPeran(Role::Facilitator, ScopeType::School, $s->schoolClass->school_id));
    $this->getJson($url)->assertForbidden();
    Sanctum::actingAs(stafDenganPeran(Role::Counselor, ScopeType::School, $s->schoolClass->school_id));
    $this->getJson($url)->assertOk()->assertJsonCount(1, 'data');
    $this->postJson($url, ['id' => $id])->assertOk();
    $this->getJson($url)->assertJsonCount(0, 'data');
});

it('memisahkan isian sus dan tindak lanjut menurut kohort', function (string $arm, string $form, int $length, int $open) {
    $s = Student::factory()->create();
    $k = $s->schoolClass;
    $k->cohort->update(['status' => 'active', 'arm' => $arm]);
    $k->forceFill(['research_stage' => 'sus'])->save();
    $s->forceFill(['activated_at' => now(), 'parent_consent_at' => now(), 'verified_at' => now(), 'assent_at' => now()])->save();
    Sanctum::actingAs($s);
    $url = '/api/siswa/instrumen';
    $this->getJson($url)->assertForbidden();
    InstrumentSubmission::create(['phase' => $arm === 'pilot' ? 'pilot' : 'posttest', 'student_id' => $s->id, 'instrument_version' => '1.2', 'submitted_at' => now(), 'client_id' => Str::uuid()]);
    $d = ['version' => '1.2', 'phase' => 'sus', 'client_id' => (string) Str::uuid(), 'answers' => array_fill(0, 10, 3)];
    $this->postJson($url, $d)->assertCreated();
    $k->forceFill(['research_stage' => $form])->save();
    $this->getJson($url)->assertOk()->assertJsonCount($length, 'items')->assertJsonCount($open, 'prompts');
    $this->postJson($url, $d)->assertConflict();
    $d = ['version' => '1.2', 'phase' => $form, 'client_id' => (string) Str::uuid(), 'answers' => array_fill(0, $length, 4), 'comments' => array_fill(0, $open, null)];
    $d['answers'][1] = null;
    $this->postJson($url, $d)->assertCreated();
    $this->postJson($url, $d)->assertOk();
    $survey = UsabilitySurvey::first();
    expect($survey->sus_score)->toBe(50.0);
    expect($survey->followup['responses'][1])->toBeNull();
    expect($survey->readability_score)->toBeNull();
    expect($survey->response_mean)->toBeNull();
})->with([['pilot', 'L10', 12, 5], ['experiment', 'L12', 16, 2]]);

it('membatasi pengaturan tahap dan observasi berdasarkan kelas dan peran', function () {
    $s = Student::factory()->create();
    $k = $s->schoolClass;
    $k->cohort->update(['arm' => 'experiment', 'status' => 'active']);
    $k->forceFill(['research_stage' => 'pretest'])->save();
    $url = '/api/staf/tahap/'.$k->id;
    $obs = '/api/staf/observasi/'.$k->id;
    $d = ['stage' => 'belajar', 'previous' => 'pretest'];
    $a = stafDenganPeran(Role::Facilitator, ScopeType::SchoolClass, $k->id);
    Sanctum::actingAs($a);
    $this->getJson('/api/staf/ruang')->assertOk()->assertJsonPath('classes.0.research', false)->assertJsonCount(0, 'check');
    $this->postJson($url, $d)->assertForbidden();
    $this->getJson('/api/penelitian/'.$k->cohort->program_id.'/statistik')->assertForbidden();
    $body = ['session' => 1, 'kind' => 'L13', 'present' => [], 'checks' => array_fill(0, 12, 1), 'notes' => ['catatan'], 'date' => '2026-12-21'];
    $this->postJson($obs, $body)->assertForbidden();
    $u = stafDenganPeran(Role::Researcher, ScopeType::Program, $k->cohort->program_id);
    Sanctum::actingAs($u);
    $this->postJson($url, ['stage' => 'posttest', 'previous' => 'pretest'])->assertConflict();
    $this->postJson($url, $d)->assertOk();
    $this->postJson($url, $d)->assertConflict();
    $this->postJson($obs, $body)->assertCreated();
    $this->postJson($obs, $body)->assertConflict();
    expect(FidelityRecord::first()->fidelity_percent)->toBe(100.0);
    Sanctum::actingAs($a);
    $body['kind'] = 'L14';
    $body['present'] = [999999];
    $this->postJson($obs, $body)->assertUnprocessable();
});
