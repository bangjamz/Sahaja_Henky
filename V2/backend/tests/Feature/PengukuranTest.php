<?php

use App\Domain\Riset\SkoringInstrumen;
use App\Enums\Role;
use App\Enums\ScopeType;
use App\Models\InstrumentSubmission;
use App\Models\Student;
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
    $s->forceFill(['parent_consent_at' => now(), 'assent_at' => now(), 'activated_at' => now()])->save();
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
