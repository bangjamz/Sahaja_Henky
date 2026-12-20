<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\BuatUndanganValidasiRequest;
use App\Models\Cohort;
use App\Models\ExpertValidation;
use App\Models\InstrumentSubmission;
use App\Models\Program;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\UsabilitySurvey;
use App\Services\StatistikPythonService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PenelitianController extends Controller
{
    public function __construct(private readonly StatistikPythonService $statistik) {}

    /**
     * Ringkasan Dasbor Peneliti: alur partisipan, kelengkapan instrumen, validasi ahli, dan usability.
     */
    public function ringkasan(Program $program): JsonResponse
    {
        Gate::authorize('viewResearch', $program);

        $cohortIds = Cohort::query()->where('program_id', $program->id)->pluck('id');
        $classIds = SchoolClass::query()->whereIn('cohort_id', $cohortIds)->pluck('id');
        $studentIds = Student::query()->whereNull('withdrawn_at')->whereIn('class_id', $classIds)->pluck('id');

        $totalSiswa = $studentIds->count();
        $consentOrangTua = Student::query()->whereIn('id', $studentIds)->whereNotNull('parent_consent_at')->count();
        $assentSiswa = Student::query()->whereIn('id', $studentIds)->whereNotNull('assent_at')->count();
        $pretestCount = InstrumentSubmission::query()->whereIn('student_id', $studentIds)->where('phase', 'pretest')->count();
        $posttestCount = InstrumentSubmission::query()->whereIn('student_id', $studentIds)->where('phase', 'posttest')->count();
        $susCount = UsabilitySurvey::query()->whereIn('student_id', $studentIds)->whereNotNull('sus_score')->count();
        $susAvg = UsabilitySurvey::query()->whereIn('student_id', $studentIds)->whereNotNull('sus_score')->avg('sus_score');

        $validasi = ExpertValidation::query()->where('program_id', $program->id)->get();

        return response()->json([
            'data' => [
                'program' => [
                    'id' => $program->id,
                    'code' => $program->code,
                    'title' => $program->title,
                ],
                'alur_partisipan' => [
                    'terdaftar' => $totalSiswa,
                    'persetujuan_orang_tua' => $consentOrangTua,
                    'assent_siswa' => $assentSiswa,
                    'pretest' => $pretestCount,
                    'posttest' => $posttestCount,
                ],
                'usability' => [
                    'jumlah_sus' => $susCount,
                    'rerata_sus' => $susAvg !== null ? round((float) $susAvg, 2) : null,
                ],
                'validasi_ahli' => [
                    'total_undangan' => $validasi->count(),
                    'sudah_mengisi' => $validasi->where('status', 'submitted')->count(),
                    'rincian' => $validasi->map(fn (ExpertValidation $v): array => [
                        'id' => $v->id, 'closed' => $v->revoked_at !== null || $v->created_at?->lt(now()->subDays(14)), 'validator_code' => $v->validator_code,
                        'instrument_code' => $v->instrument_code,
                        'expertise' => $v->expertise,
                        'status' => $v->status,
                        'submitted_at' => $v->submitted_at?->toIso8601String(),
                    ])->values()->all(),
                ],
            ],
        ]);
    }

    /**
     * Menjalankan mesin analisis statistik Python (ANCOVA, Quade ANCOVA, PROCESS Model 4, KR-20, CVI, SUS).
     */
    public function statistik(Program $program): JsonResponse
    {
        Gate::authorize('viewResearch', $program);

        $muatan = $this->statistik->bangunMuatanAnonim($program, bootstrapResample: 5000);
        $hasil = $this->statistik->jalankanAnalisis($muatan);

        return response()->json([
            'data' => $hasil,
        ]);
    }

    /**
     * Mengekspor dataset penelitian anonim (tanpa identitas asli) dalam format Excel (.xlsx) 7 sheet.
     */
    public function eksporExcel(Program $program): BinaryFileResponse
    {
        Gate::authorize('viewResearch', $program);

        $muatan = $this->statistik->bangunMuatanAnonim($program, bootstrapResample: 5000);
        $path = $this->statistik->buatBerkasExcel($muatan);
        $namaBerkas = sprintf('sahaja_%s_%s.xlsx', $program->code, now()->format('Y-m-d'));

        return response()
            ->download($path, $namaBerkas, [
                'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            ])
            ->deleteFileAfterSend(true);
    }

    /**
     * Membuat undangan validasi ahli (L07, L08, L09 CVI) dengan token acak yang hanya tampil sekali.
     */
    public function buatUndanganValidasi(BuatUndanganValidasiRequest $request, Program $program): JsonResponse
    {
        Gate::authorize('viewResearch', $program);

        /** @var array<string, mixed> $tervalidasi */
        $tervalidasi = $request->validated();
        $tokenMentah = Str::random(32);

        $validasi = ExpertValidation::query()->create([
            'program_id' => $program->id,
            'validator_code' => $tervalidasi['validator_code'],
            'instrument_code' => $tervalidasi['instrument_code'],
            'expertise' => $tervalidasi['expertise'],
            'token_hash' => hash('sha256', $tokenMentah),
            'status' => 'pending',
            'max_scale' => $tervalidasi['max_scale'] ?? 4,
        ]);

        return response()->json([
            'data' => [
                'id' => $validasi->id,
                'validator_code' => $validasi->validator_code,
                'instrument_code' => $validasi->instrument_code,
                'expertise' => $validasi->expertise,
                'status' => $validasi->status,
                'token' => $tokenMentah,
            ],
        ], 201);
    }
}
