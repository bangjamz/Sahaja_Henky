<?php

use App\Domain\Riset\SkoringInstrumen as Score;
use App\Models\InstrumentSubmission;
use App\Models\SessionProgress;
use App\Models\UsabilitySurvey;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if (config('app.url') !== 'https://demo.appsahaja.my.id') {
    throw new RuntimeException('Hanya untuk demo SAHAJA.');
}
mt_srand(21122026);
DB::transaction(function () {
    $training = DB::table('programs')->where('code', 'sim-sahaja')->sole();
    $research = DB::table('role_assignments')->where('scope_type', 'program')
        ->where('scope_id', $training->id)->where('role', 'researcher_pii')->whereNull('revoked_at')->sole();
    if (DB::table('programs')->where('code', 'sim-100')->exists()) {
        throw new RuntimeException('Program sudah ada.');
    }
    $make = fn ($table, $row) => DB::table($table)->insertGetId($row + ['created_at' => now(), 'updated_at' => now()]);
    $program = $make('programs', ['organization_id' => $training->organization_id, 'code' => 'sim-100',
        'title' => '[SIMULASI] Data lengkap · 100 siswa', 'level' => 'smp', 'status' => 'active']);
    DB::table('role_assignments')->insert(['user_id' => $research->user_id, 'role' => 'researcher_pii',
        'scope_type' => 'program', 'scope_id' => $program, 'granted_at' => now()]);
    $start = now()->subDays(65)->startOfDay()->addHours(8);
    $clip = fn ($x) => max(1, min(5, (int) round($x)));
    foreach (['experiment' => 'E', 'control' => 'K'] as $arm => $letter) {
        $exp = $arm === 'experiment';
        $school = $make('schools', ['organization_id' => $training->organization_id, 'code' => 'SIM100'.$letter,
            'name' => '[SIMULASI] SMP '.($exp ? 'Intervensi' : 'Kontrol'), 'district' => 'Simulasi', 'type' => 'smp_negeri']);
        $cohort = $make('cohorts', ['program_id' => $program, 'school_id' => $school, 'arm' => $arm,
            'start_date' => $start->toDateString(), 'posttest_week' => 9, 'status' => 'active']);
        foreach (['VIII-A', 'VIII-B'] as $group => $name) {
            $class = $make('classes', ['school_id' => $school, 'cohort_id' => $cohort, 'name' => $name, 'research_stage' => 'closed']);
            for ($i = 1; $i <= 25; $i++) {
                $code = sprintf('SIM%s-%03d', $letter, 25*$group+$i);
                $student = $make('students', ['class_id' => $class, 'resp_code' => $code, 'status' => 'active',
                    'parent_consent_at' => $start->copy()->subDays(2), 'assent_at' => $start->copy()->subDay(),
                    'verified_at' => $start->copy()->subDay(), 'activated_at' => $exp ? $start : null]);
                $demo = array_combine(array_map(fn ($n) => 'A'.$n, range(1, 12)), [
                    mt_rand(1,3), mt_rand(1,2), 2, 1, mt_rand(1,4), mt_rand(1,5), mt_rand(1,5), mt_rand(1,2),
                    mt_rand(1,4), mt_rand(1,4), [mt_rand(1,3), mt_rand(4,6)], mt_rand(1,3)]);
                $ability = mt_rand(32,78);
                $attitude = mt_rand(23,41)/10;
                foreach (['pretest', 'posttest'] as $post => $phase) {
                    $pg = $sk = [];
                    $p = $ability + $post * (mt_rand(-8,10) + ($exp ? 12 : 1));
                    foreach (Score::KUNCI_STDKQ as $correct) {
                        $pg[] = mt_rand(1,100) <= $p ? $correct : (mt_rand(1,3) === 1 ? 3 : 3-$correct);
                    }
                    foreach (range(1,10) as $no) {
                        $x = $clip($attitude + mt_rand(-15,15)/10 + $post*($exp ? 0.48 : 0.05));
                        $sk[] = in_array($no, Score::BUTIR_SIKAP_NEGATIF, true) ? 6-$x : $x;
                    }
                    $b = Score::skorPengetahuan($pg);
                    $c = Score::skorSikap($sk);
                    $time = $start->copy()->addDays($post*63)->addMinutes(mt_rand(0,12));
                    $duration = mt_rand(12,24);
                    InstrumentSubmission::create(['student_id' => $student, 'phase' => $phase, 'instrument_version' => '1.2',
                        'client_id' => (string) Str::uuid(), 'started_at' => $time, 'submitted_at' => $time->copy()->addMinutes($duration),
                        'duration_minutes' => $duration, 'demographics_json' => $demo,
                        'stdkq_answers_json' => $pg, 'stdkq_scores_json' => $b['scores'], 'stdkq_total' => $b['total'],
                        'stdkq_category' => $b['category'], 'attitude_answers_json' => $sk, 'attitude_scores_json' => $c['scores'],
                        'attitude_total' => $c['total'], 'attitude_category' => $c['category']]);
                }
                if (!$exp) {
                    continue;
                }
                foreach (range(1,8) as $s) {
                    SessionProgress::create(['student_id' => $student, 'session_no' => $s, 'attended' => true,
                        'completed' => true, 'mode' => 'class', 'learning_minutes' => mt_rand(35,75),
                        'completed_at' => $start->copy()->addDays(7*$s)->addMinutes(90), 'forum_posts_count' => $s === 6 ? mt_rand(0,2) : 0]);
                }
                $rating = mt_rand(29,47)/10;
                $sus = array_map(function ($n) use ($rating, $clip) {
                    $x = $clip($rating+mt_rand(-12,12)/10);
                    return $n%2 ? $x : 6-$x;
                }, range(1,10));
                $response = array_map(fn () => $clip($rating+mt_rand(-14,14)/10), range(1,16));
                $survey = UsabilitySurvey::create(['student_id' => $student, 'phase' => 'posttest', 'client_id' => (string) Str::uuid(),
                    'submitted_at' => $start->copy()->addDays(63)->addHour(), 'sus_items_json' => $sus, 'sus_score' => Score::skorSus($sus),
                    'response_items_json' => $response, 'response_mean' => round(array_sum($response)/16,2)]);
                $survey->forceFill(['followup_id' => (string) Str::uuid(),
                    'followup' => ['form' => 'L12', 'responses' => $response, 'comments' => [null,null]]])->save();
            }
        }
    }
    echo "Program simulasi $program dibuat.\n";
});
