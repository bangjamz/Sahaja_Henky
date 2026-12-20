<?php

namespace App\Services;

use App\Enums\CohortArm;
use App\Models\Cohort;
use App\Models\ExpertValidation;
use App\Models\FidelityRecord;
use App\Models\InstrumentSubmission;
use App\Models\Program;
use App\Models\School;
use App\Models\SchoolClass;
use App\Models\SessionProgress;
use App\Models\Student;
use App\Models\UsabilitySurvey;
use Illuminate\Support\Collection;
use RuntimeException;
use Symfony\Component\Process\Process;

/**
 * Jembatan ke layanan statistik Python (services/stats-engine) dan pembentuk
 * muatan anonim berdasarkan Codebook dr. Henky.
 *
 * Tidak pernah membaca tabel di skema rahasia.
 */
final class StatistikPythonService
{
    /**
     * @return array<string, mixed>
     */
    public function bangunMuatanAnonim(Program $program, int $bootstrapResample = 5000): array
    {
        $cohortIds = Cohort::query()->where('program_id', $program->id)->pluck('id');
        /** @var Collection<int, Cohort> $cohorts */
        $cohorts = Cohort::query()->whereIn('id', $cohortIds)->with('school')->get()->keyBy('id');
        /** @var Collection<int, SchoolClass> $classes */
        $classes = SchoolClass::query()->whereIn('cohort_id', $cohortIds)->get()->keyBy('id');
        /** @var Collection<int, Student> $students */
        $students = Student::query()->whereNull('withdrawn_at')->whereIn('class_id', $classes->keys())->get();

        $studentIds = $students->pluck('id');
        /** @var Collection<int, Collection<int, InstrumentSubmission>> $submissionsByStudent */
        $submissionsByStudent = InstrumentSubmission::query()
            ->whereIn('student_id', $studentIds)
            ->get()
            ->groupBy('student_id');

        /** @var Collection<int, Collection<int, SessionProgress>> $progressByStudent */
        $progressByStudent = SessionProgress::query()
            ->whereIn('student_id', $studentIds)
            ->get()
            ->groupBy('student_id');

        /** @var Collection<int, Collection<int, UsabilitySurvey>> $usabilityByStudent */
        $usabilityByStudent = UsabilitySurvey::query()
            ->whereIn('student_id', $studentIds)
            ->get()
            ->groupBy('student_id');

        $participants = [];
        $longMeasurements = [];
        $pilotStdkq = [];
        $pilotAttitude = [];
        $susItems = [];
        $readabilityScores = [];
        $responseScores = [];
        $usabilityRecords = [];

        foreach ($students as $student) {
            /** @var SchoolClass|null $kelas */
            $kelas = $classes->get($student->class_id);
            /** @var Cohort|null $cohort */
            $cohort = $kelas !== null ? $cohorts->get($kelas->cohort_id) : null;
            /** @var School|null $school */
            $school = $cohort?->school;

            $arm = $cohort?->arm;
            $kelompok = match ($arm) {
                CohortArm::Experiment => 1,CohortArm::Control => 0,default => null
            };
            $kodeSekolah = $school !== null ? $school->code : 'UNK';

            /** @var Collection<int, InstrumentSubmission> $subs */
            $subs = $submissionsByStudent->get($student->id, collect());
            /** @var InstrumentSubmission|null $pre */
            $pre = $subs->firstWhere('phase', 'pretest');
            /** @var InstrumentSubmission|null $post */
            $post = $subs->firstWhere('phase', 'posttest');
            /** @var InstrumentSubmission|null $pilot */
            $pilot = $subs->firstWhere('phase', 'pilot');

            if ($pilot !== null) {
                if (is_array($pilot->stdkq_scores_json) && ! in_array(null, $pilot->stdkq_scores_json, true) && count($pilot->stdkq_scores_json) === 27) {
                    $pilotStdkq[] = array_values($pilot->stdkq_scores_json);
                }
                if (is_array($pilot->attitude_scores_json) && ! in_array(null, $pilot->attitude_scores_json, true) && count($pilot->attitude_scores_json) === 10) {
                    $pilotAttitude[] = array_values($pilot->attitude_scores_json);
                }
            }

            foreach ($subs as $sub) {
                $tahapKode = match ($sub->phase) {
                    'analysis' => 1,
                    'pilot' => 2,
                    'pretest' => 3,
                    'posttest' => 4,
                    default => 0,
                };
                $longMeasurements[] = [
                    'id_resp' => $student->resp_code,
                    'sekolah' => $kodeSekolah,
                    'kelompok' => $kelompok,
                    'tahap' => $tahapKode,
                    'tgl_isi' => $sub->submitted_at->toDateString(),
                    'durasi_isi' => $sub->duration_minutes,
                    'versi_instr' => $sub->instrument_version,
                    'pg_raw' => $sub->stdkq_answers_json ?? [],
                    'sk_raw' => $sub->attitude_answers_json ?? [],
                    'demografi' => $sub->demographics_json ?? [],
                    'pg_scores' => is_array($sub->stdkq_scores_json) ? array_values($sub->stdkq_scores_json) : [],
                    'pg_total' => $sub->stdkq_total,
                    'pg_kat' => $sub->stdkq_category,
                    'sk_scores' => is_array($sub->attitude_scores_json) ? array_values($sub->attitude_scores_json) : [],
                    'sk_total' => $sub->attitude_total,
                    'sk_kat' => $sub->attitude_category,
                ];
            }

            /** @var Collection<int, SessionProgress> $progs */
            $progs = $progressByStudent->get($student->id, collect())->keyBy('session_no');
            $hadirSesi = [];
            $selesaiSesi = [];
            $kuisSesi = [];
            $jmlSesiSelesai = 0;
            $menitBelajar = 0;
            $jmlPostForum = 0;

            for ($s = 1; $s <= 8; $s++) {
                /** @var SessionProgress|null $p */
                $p = $progs->get($s);
                $hadir = $p !== null && $p->attended ? 1 : 0;
                $selesai = $p !== null && $p->completed ? 1 : 0;
                $hadirSesi[] = $hadir;
                $selesaiSesi[] = $selesai;
                $kuisSesi[] = $p?->quiz_score;
                $jmlSesiSelesai += $selesai;
                $menitBelajar += $p !== null ? (int) $p->learning_minutes : 0;
                $jmlPostForum += $p !== null ? (int) $p->forum_posts_count : 0;
            }

            /** @var Collection<int, UsabilitySurvey> $usabs */
            $usabs = $usabilityByStudent->get($student->id, collect());
            /** @var UsabilitySurvey|null $latestUsab */
            $latestUsab = $usabs->sortByDesc('submitted_at')->first();
            foreach ($usabs as $u) {
                if (is_array($u->sus_items_json) && ! in_array(null, $u->sus_items_json, true) && count($u->sus_items_json) === 10) {
                    $susItems[] = array_values($u->sus_items_json);
                }
                if ($u->readability_score !== null) {
                    $readabilityScores[] = $u->readability_score;
                }
                if ($u->response_mean !== null) {
                    $responseScores[] = $u->response_mean;
                }
                $usabilityRecords[] = [
                    'id_resp' => $student->resp_code,
                    'tahap' => $u->phase,
                    'sus_items' => is_array($u->sus_items_json) ? array_values($u->sus_items_json) : [],
                    'sus_skor' => $u->sus_score,
                    'keterbacaan_l10' => $u->readability_score,
                    'respon_rerata_l12' => $u->response_mean,
                    'responses' => $u->followup['responses'] ?? [], 'rs_saran' => null,
                ];
            }

            /** @var array<string, mixed> $demo */
            $demo = is_array($pre?->demographics_json) ? $pre->demographics_json : [];

            if ($kelompok === null) {
                continue;
            }
            $participants[] = [
                'id_resp' => $student->resp_code,
                'sekolah' => $kodeSekolah,
                'kabupaten' => $school?->district,
                'kelompok' => $kelompok,
                'usia' => $demo['usia'] ?? (isset($demo['A1']) ? 12 + $demo['A1'] : null),
                'jk' => $demo['jk'] ?? $demo['A2'] ?? null,
                'kelas' => $demo['kelas'] ?? $demo['A3'] ?? null,
                'hp_sendiri' => $demo['hp_sendiri'] ?? $demo['A8'] ?? null,
                'internet' => $demo['internet'] ?? $demo['A9'] ?? null,
                'pernah_edukasi' => $demo['pernah_edukasi'] ?? $demo['A12'] ?? null,
                'pg_pre' => $pre?->stdkq_total,
                'pg_post' => $post?->stdkq_total,
                'sk_pre' => $pre?->attitude_total,
                'sk_post' => $post?->attitude_total,
                'jml_sesi_selesai' => $jmlSesiSelesai,
                'menit_belajar' => $menitBelajar,
                'jml_login' => $progs->count(),
                'jml_post_forum' => $jmlPostForum,
                'sus_skor' => $latestUsab?->sus_score,
                'hadir_sesi' => $hadirSesi,
                'selesai_sesi' => $selesaiSesi,
                'kuis_sesi' => $kuisSesi,
            ];
        }

        $validations = ExpertValidation::query()
            ->where('program_id', $program->id)
            ->where('status', 'submitted')
            ->get()
            ->map(fn (ExpertValidation $v): array => [
                'validator_code' => $v->validator_code,
                'instrument_code' => $v->instrument_code,
                'expertise' => $v->expertise,
                'max_scale' => $v->max_scale,
                'scores' => is_array($v->scores_json) ? $v->scores_json : [],
                'notes' => $v->notes,
                'submitted_at' => $v->submitted_at?->toDateString(),
            ])
            ->all();

        return [
            'simulation' => str_starts_with($program->title, '[SIMULASI]'),
            'records' => FidelityRecord::whereIn('class_id', $classes->keys())->get()->map(fn ($x) => ['class' => $x->class_id, 'kind' => $x->kind, 'session' => $x->session_no, 'value' => $x->fidelity_percent, 'present' => count($x->payload_json['present'] ?? []), 'checks' => $x->payload_json['checks'] ?? []])->all(),
            'participants' => $participants,
            'long_measurements' => $longMeasurements,
            'expert_validations' => $validations,
            'pilot_stdkq_scores' => $pilotStdkq,
            'pilot_attitude_scores' => $pilotAttitude,
            'sus_items' => $susItems,
            'readability_scores' => $readabilityScores,
            'response_scores' => $responseScores,
            'usability_records' => $usabilityRecords,
            'bootstrap_resample' => $bootstrapResample,
        ];
    }

    /**
     * @param  array<string, mixed>  $muatan
     * @return array<string, mixed>
     */
    public function jalankanAnalisis(array $muatan): array
    {
        $script = base_path('../services/stats-engine/analyze.py');
        $python = $this->jalurPython();
        $tempIn = tempnam(sys_get_temp_dir(), 'sahaja_stats_');
        if ($tempIn === false) {
            throw new RuntimeException('Gagal membuat berkas sementara analisis.');
        }

        file_put_contents($tempIn, (string) json_encode($muatan, JSON_UNESCAPED_UNICODE));

        try {
            $process = new Process([$python, $script, $tempIn]);
            $process->setTimeout(60);
            $process->mustRun();

            /** @var array<string, mixed>|null $decoded */
            $decoded = json_decode($process->getOutput(), true);
            if (! is_array($decoded)) {
                throw new RuntimeException('Keluaran mesin statistik tidak valid.');
            }

            return $decoded;
        } finally {
            @unlink($tempIn);
        }
    }

    /**
     * Menghasilkan berkas Excel (.xlsx) 7 sheet di jalur sementara dan mengembalikan jalurnya.
     *
     * @param  array<string, mixed>  $muatan
     */
    public function buatBerkasExcel(array $muatan): string
    {
        $script = base_path('../services/stats-engine/export_excel.py');
        $python = $this->jalurPython();
        $tempIn = tempnam(sys_get_temp_dir(), 'sahaja_xls_in_');
        $tempOut = tempnam(sys_get_temp_dir(), 'sahaja_xls_out_');
        if ($tempIn === false || $tempOut === false) {
            throw new RuntimeException('Gagal membuat berkas sementara ekspor Excel.');
        }

        $xlsxPath = $tempOut.'.xlsx';
        @unlink($tempOut);
        file_put_contents($tempIn, (string) json_encode($muatan, JSON_UNESCAPED_UNICODE));

        try {
            $process = new Process([$python, $script, $tempIn, $xlsxPath]);
            $process->setTimeout(60);
            $process->mustRun();

            return $xlsxPath;
        } finally {
            @unlink($tempIn);
        }
    }

    private function jalurPython(): string
    {
        $dariConfig = config('services.python_bin');
        if (is_string($dariConfig) && $dariConfig !== '') {
            return $dariConfig;
        }

        return 'python3';
    }
}
