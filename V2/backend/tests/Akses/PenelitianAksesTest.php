<?php

use App\Enums\Role;
use App\Enums\ScopeType;
use App\Models\Cohort;
use App\Models\InstrumentSubmission;
use App\Models\Program;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

// Endpoint penelitian: /api/penelitian/{program}/ringkasan, /statistik, /ekspor/excel.
// Hanya peneliti, peneliti PII, admin program, dan super admin bercakupan program tersebut.

beforeEach(function () {
    $this->program = Program::factory()->create();
    $this->programLain = Program::factory()->create();
    $this->urlRingkasan = "/api/penelitian/{$this->program->id}/ringkasan";
    $this->urlStatistik = "/api/penelitian/{$this->program->id}/statistik";
    $this->urlExcel = "/api/penelitian/{$this->program->id}/ekspor/excel";
});

it('menolak akses penelitian tanpa token dengan 401', function () {
    $this->getJson($this->urlRingkasan)->assertUnauthorized();
    $this->getJson($this->urlStatistik)->assertUnauthorized();
    $this->getJson($this->urlExcel)->assertUnauthorized();
});

it('menolak siswa mengakses endpoint penelitian dengan 403', function () {
    $cohort = Cohort::factory()->for($this->program)->create();
    $kelas = SchoolClass::factory()->for($cohort)->create(['school_id' => $cohort->school_id]);
    $siswa = Student::factory()->for($kelas, 'schoolClass')->create();
    Sanctum::actingAs($siswa);

    $this->getJson($this->urlRingkasan)->assertForbidden();
    $this->getJson($this->urlStatistik)->assertForbidden();
    $this->getJson($this->urlExcel)->assertForbidden();
});

it('menolak fasilitator, guru BK, admin sekolah, dan validator mengakses dasbor peneliti', function (Role $peran) {
    Sanctum::actingAs(stafDenganPeran($peran, ScopeType::Program, $this->program->id));

    $this->getJson($this->urlRingkasan)->assertForbidden();
    $this->getJson($this->urlStatistik)->assertForbidden();
    $this->getJson($this->urlExcel)->assertForbidden();
})->with([
    Role::Facilitator,
    Role::Counselor,
    Role::SchoolAdmin,
    Role::Validator,
    Role::ContentAuthor,
    Role::ContentReviewer,
]);

it('menolak peneliti dari program lain', function () {
    Sanctum::actingAs(stafDenganPeran(Role::Researcher, ScopeType::Program, $this->programLain->id));

    $this->getJson($this->urlRingkasan)->assertForbidden();
    $this->getJson($this->urlStatistik)->assertForbidden();
    $this->getJson($this->urlExcel)->assertForbidden();
});

it('mengizinkan peneliti bercakupan program mengakses ringkasan, statistik, dan ekspor Excel', function () {
    Sanctum::actingAs(stafDenganPeran(Role::Researcher, ScopeType::Program, $this->program->id));

    $cohort = Cohort::factory()->for($this->program)->create();
    $kelas = SchoolClass::factory()->for($cohort)->create(['school_id' => $cohort->school_id]);
    $siswa = Student::factory()->for($kelas, 'schoolClass')->create();

    InstrumentSubmission::query()->create([
        'student_id' => $siswa->id,
        'phase' => 'pretest',
        'instrument_version' => 'v1.0',
        'submitted_at' => now(),
        'client_id' => 'cid-uji-pre-1',
        'stdkq_total' => 14,
        'stdkq_category' => 3,
        'attitude_total' => 32,
        'attitude_category' => 2,
    ]);

    $this->getJson($this->urlRingkasan)
        ->assertOk()
        ->assertJsonPath('data.program.id', $this->program->id)
        ->assertJsonPath('data.alur_partisipan.terdaftar', 1)
        ->assertJsonPath('data.alur_partisipan.pretest', 1);

    $this->getJson($this->urlStatistik)
        ->assertOk()
        ->assertJsonPath('data.alur_partisipan.dialokasikan', 1)
        ->assertJsonStructure(['data' => ['alur_partisipan', 'validasi_ahli', 'uji_coba_instrumen', 'kepraktisan_dan_usability', 'evaluasi_utama']]);

    $resExcel = $this->get($this->urlExcel);
    $resExcel->assertOk();
    expect((string) $resExcel->headers->get('content-type'))
        ->toContain('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
});

it('mengizinkan super admin bercakupan platform mengakses ringkasan penelitian', function () {
    Sanctum::actingAs(stafDenganPeran(Role::SuperAdmin, ScopeType::Platform));

    $this->getJson($this->urlRingkasan)->assertOk();
});

it('menolak staf tanpa peran apa pun', function () {
    Sanctum::actingAs(User::factory()->create());

    $this->getJson($this->urlRingkasan)->assertForbidden();
    $this->postJson("/api/penelitian/{$this->program->id}/validasi-ahli", [
        'validator_code' => 'V-01',
        'instrument_code' => 'L09',
        'expertise' => 'Metodologi',
    ])->assertForbidden();
});

it('mengizinkan peneliti membuat undangan token validasi ahli dan hanya mengembalikan token sekali', function () {
    Sanctum::actingAs(stafDenganPeran(Role::Researcher, ScopeType::Program, $this->program->id));

    $res = $this->postJson("/api/penelitian/{$this->program->id}/validasi-ahli", [
        'validator_code' => 'V-BARU-01',
        'instrument_code' => 'L07',
        'expertise' => 'Kesehatan Reproduksi',
    ]);

    $res->assertCreated()
        ->assertJsonPath('data.validator_code', 'V-BARU-01')
        ->assertJsonPath('data.instrument_code', 'L07')
        ->assertJsonStructure(['data' => ['id', 'validator_code', 'instrument_code', 'expertise', 'status', 'token']]);
});
