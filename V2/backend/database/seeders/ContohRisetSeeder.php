<?php

namespace Database\Seeders;

use App\Enums\CohortArm;
use App\Models\Cohort;
use App\Models\ExpertValidation;
use App\Models\InstrumentSubmission;
use App\Models\Organization;
use App\Models\Program;
use App\Models\School;
use App\Models\SchoolClass;
use App\Models\SessionProgress;
use App\Models\Student;
use App\Models\UsabilitySurvey;
use Illuminate\Database\Seeder;

/**
 * Seeder data sintetis [CONTOH] untuk pengembangan lokal dan uji Dasbor Peneliti.
 * Tidak mengandung data siswa asli.
 */
class ContohRisetSeeder extends Seeder
{
    public function run(): void
    {
        $org = Organization::query()->firstOrCreate(
            ['name' => '[CONTOH] Riset Disertasi SAHAJA'],
            ['type' => 'research'],
        );

        $program = Program::query()->firstOrCreate(
            ['code' => 'ims-smp'],
            [
                'organization_id' => $org->id,
                'title' => 'SAHAJA Pencegahan IMS Siswa SMP',
                'level' => 'smp',
                'modules_json' => ['instrumen_riset' => true, 'mode_kelas' => true, 'forum' => true],
                'status' => 'active',
            ],
        );

        $sekolahSpec = [
            ['code' => 'E1', 'name' => '[CONTOH] SMP Eksperimen 1', 'arm' => CohortArm::Experiment],
            ['code' => 'E2', 'name' => '[CONTOH] SMP Eksperimen 2', 'arm' => CohortArm::Experiment],
            ['code' => 'K1', 'name' => '[CONTOH] SMP Kontrol 1', 'arm' => CohortArm::Control],
            ['code' => 'K2', 'name' => '[CONTOH] SMP Kontrol 2', 'arm' => CohortArm::Control],
        ];

        foreach ($sekolahSpec as $spec) {
            $school = School::query()->firstOrCreate(
                ['code' => $spec['code']],
                [
                    'organization_id' => $org->id,
                    'name' => $spec['name'],
                    'district' => 'Pati',
                    'type' => 'smp_negeri',
                ],
            );

            $cohort = Cohort::query()->firstOrCreate(
                ['program_id' => $program->id, 'school_id' => $school->id, 'arm' => $spec['arm']],
                ['start_date' => '2027-04-01', 'posttest_week' => 9, 'status' => 'active'],
            );

            $kelas = SchoolClass::query()->firstOrCreate(
                ['cohort_id' => $cohort->id, 'name' => '8A'],
                ['school_id' => $school->id],
            );

            $isExp = $spec['arm'] === CohortArm::Experiment;
            for ($i = 1; $i <= 6; $i++) {
                $respCode = sprintf('%s-%03d', $spec['code'], $i);
                $student = Student::query()->firstOrCreate(
                    ['resp_code' => $respCode],
                    [
                        'class_id' => $kelas->id,
                        'pseudonym' => 'Contoh'.$spec['code'].$i,
                        'avatar' => 'av-penyu',
                        'status' => 'active',
                        'parent_consent_at' => now()->subWeeks(9),
                        'assent_at' => now()->subWeeks(9),
                        'activated_at' => now()->subWeeks(9),
                    ],
                );

                $pgPre = 11 + ($i % 5);
                $pgPost = $isExp ? min(27, $pgPre + 9 + ($i % 2)) : min(27, $pgPre + 1);
                $skPre = 30 + ($i % 4);
                $skPost = $isExp ? min(50, $skPre + 11 + ($i % 3)) : min(50, $skPre + 1);

                InstrumentSubmission::query()->firstOrCreate(
                    ['student_id' => $student->id, 'phase' => 'pretest'],
                    [
                        'instrument_version' => 'v1.0',
                        'submitted_at' => now()->subWeeks(9),
                        'duration_minutes' => 18,
                        'display_class' => 'mobile',
                        'client_id' => 'seed-pre-'.$respCode,
                        'demographics_json' => ['usia' => 14, 'jk' => ($i % 2) + 1, 'kelas' => 8, 'hp_sendiri' => 1],
                        'stdkq_total' => $pgPre,
                        'stdkq_category' => $pgPre >= 15 ? 2 : 3,
                        'attitude_total' => $skPre,
                        'attitude_category' => 2,
                    ],
                );

                InstrumentSubmission::query()->firstOrCreate(
                    ['student_id' => $student->id, 'phase' => 'posttest'],
                    [
                        'instrument_version' => 'v1.0',
                        'submitted_at' => now()->subDays(2),
                        'duration_minutes' => 16,
                        'display_class' => 'mobile',
                        'client_id' => 'seed-post-'.$respCode,
                        'stdkq_total' => $pgPost,
                        'stdkq_category' => $pgPost >= 21 ? 1 : ($pgPost >= 15 ? 2 : 3),
                        'attitude_total' => $skPost,
                        'attitude_category' => $skPost >= 40 ? 1 : 2,
                    ],
                );

                if ($isExp) {
                    for ($s = 1; $s <= 7; $s++) {
                        SessionProgress::query()->firstOrCreate(
                            ['student_id' => $student->id, 'session_no' => $s],
                            [
                                'attended' => true,
                                'completed' => true,
                                'quiz_score' => 80,
                                'learning_minutes' => 40,
                                'forum_posts_count' => $s === 6 ? 2 : 0,
                                'mode' => 'class',
                                'completed_at' => now()->subWeeks(9 - $s),
                            ],
                        );
                    }

                    UsabilitySurvey::query()->firstOrCreate(
                        ['student_id' => $student->id, 'phase' => 'posttest'],
                        [
                            'sus_items_json' => [5, 2, 4, 2, 5, 2, 4, 2, 5, 2],
                            'sus_score' => 82.5,
                            'readability_score' => 90.0,
                            'response_mean' => 4.4,
                            'suggestion_text' => '[CONTOH] Aplikasinya seru dan gampang dipakai.',
                            'client_id' => 'seed-sus-'.$respCode,
                            'submitted_at' => now()->subDays(2),
                        ],
                    );
                }
            }
        }

        foreach (['L07' => 'V-M1', 'L08' => 'V-D1', 'L09' => 'V-I1'] as $instr => $kode) {
            ExpertValidation::query()->firstOrCreate(
                ['program_id' => $program->id, 'validator_code' => $kode],
                [
                    'instrument_code' => $instr,
                    'expertise' => '[CONTOH] Pakar Validasi '.$instr,
                    'token_hash' => hash('sha256', 'seed-token-'.$kode),
                    'status' => 'submitted',
                    'max_scale' => 4,
                    'scores_json' => ['b01' => 4, 'b02' => 4, 'b03' => 3],
                    'notes' => '[CONTOH] Sudah layak digunakan untuk uji coba.',
                    'submitted_at' => now()->subDays(5),
                ],
            );
        }
    }
}
