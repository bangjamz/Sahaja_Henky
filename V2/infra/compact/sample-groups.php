<?php

use Illuminate\Support\Facades\DB;

require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if (config('app.url') !== 'https://demo.appsahaja.my.id') {
    throw new RuntimeException('Hanya untuk demo SAHAJA.');
}
DB::transaction(function () {
    $program = DB::table('programs')->where('code', 'sim-100')->where('title', 'like', '[SIMULASI]%')->sole();
    foreach (['experiment' => 'E', 'control' => 'K'] as $arm => $letter) {
        $school = DB::table('schools')->where('code', 'SIM100'.$letter)->sole();
        $cohort = DB::table('cohorts')->where('program_id', $program->id)->where('school_id', $school->id)->where('arm', $arm)->sole();
        $class = DB::table('classes')->where('cohort_id', $cohort->id)->where('name', 'VIII-B')->first();
        if (!$class) {
            continue;
        }
        if (DB::table('students')->where('class_id', $class->id)->where('resp_code', 'like', 'SIM'.$letter.'-%')->count() !== 25) {
            throw new RuntimeException('Cakupan data berbeda.');
        }
        $newSchool = DB::table('schools')->insertGetId(['organization_id' => $program->organization_id, 'code' => $school->code.'2',
            'name' => $school->name.' B', 'district' => 'Simulasi', 'type' => $school->type, 'created_at' => now(), 'updated_at' => now()]);
        DB::table('schools')->where('id', $school->id)->update(['name' => $school->name.' A']);
        $newCohort = DB::table('cohorts')->insertGetId(['program_id' => $program->id, 'school_id' => $newSchool,
            'arm' => $arm, 'start_date' => $cohort->start_date, 'posttest_week' => 9, 'status' => 'active', 'created_at' => now(), 'updated_at' => now()]);
        DB::table('classes')->where('id', $class->id)->update(['cohort_id' => $newCohort, 'school_id' => $newSchool]);
        if ($arm === 'experiment') {
            foreach (DB::table('classes')->whereIn('cohort_id', [$cohort->id, $newCohort])->pluck('id') as $classId) {
                foreach (DB::table('students')->where('class_id', $classId)->orderBy('resp_code')->get() as $i => $s) {
                    $missed = [0,1,0,2,0,1,0,0,3,0][$i%10];
                    DB::table('session_progresses')->where('student_id', $s->id)->where('session_no', '>', 8-$missed)
                        ->update(['completed' => false, 'attended' => false, 'completed_at' => null, 'learning_minutes' => 0, 'forum_posts_count' => 0]);
                }
            }
        }
    }
    echo "OK\n";
});
