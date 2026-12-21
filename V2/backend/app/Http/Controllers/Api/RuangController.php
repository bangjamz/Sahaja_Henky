<?php

namespace App\Http\Controllers\Api;

use App\Domain\Akses\Akses;
use App\Enums\Role;
use App\Models\ExpertValidation;
use App\Models\FidelityRecord;
use App\Models\InstrumentSubmission;
use App\Models\ParentConsent;
use App\Models\Program;
use App\Models\SchoolClass;
use App\Models\SessionContent;
use App\Models\SessionProgress;
use App\Models\Student;
use App\Models\UsabilitySurvey;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

final class RuangController
{
    /** @return list<string> */
    private function langkah(SchoolClass $k): array
    {
        return match ($k->cohort?->arm->value) {
            'experiment' => ['pretest', 'belajar', 'posttest', 'sus', 'L12', 'closed'],
            'control' => ['pretest', 'posttest', 'closed'],
            'pilot' => ['pilot', 'belajar', 'sus', 'L10', 'closed'],
            'survey' => ['analysis', 'closed'],default => []
        };
    }

    private function peneliti(User $u, SchoolClass $k): bool
    {
        return $k->cohort?->program instanceof Program && Gate::forUser($u)->allows('viewResearch', $k->cohort->program);
    }

    public function index(Request $r): JsonResponse
    {
        $u = $r->user();
        abort_unless($u !== null, 403);
        $classes = [];
        $canResearch = false;
        foreach (SchoolClass::with(['cohort.program', 'school'])->orderBy('id')->get() as $k) {
            $c = $k->cohort;
            if (! $c || $c->status !== 'active' || ! $this->langkah($k)) {
                continue;
            }
            $research = $this->peneliti($u, $k);
            if (! $research && ! Akses::punya($u, Role::Facilitator, $k)) {
                continue;
            }
            $canResearch = $canResearch || $research;
            $verify = Akses::punya($u, Role::ResearcherPii, $k);
            $kids = $k->students()->orderBy('resp_code')->whereNull('withdrawn_at')->get();
            $ids = $kids->modelKeys();
            $logs = FidelityRecord::where('class_id', $k->id)->get();
            $progress = SessionProgress::whereIn('student_id', $ids)->get();
            $forms = InstrumentSubmission::whereIn('student_id', $ids)->get();
            $surveys = UsabilitySurvey::whereIn('student_id', $ids)->get();
            $st = $k->research_stage ?? config('riset.kelas.'.$k->id);
            $classes[] = ['id' => $k->id, 'name' => $k->name, 'school' => $k->school?->name, 'program' => $c->program_id, 'title' => $c->program?->title, 'arm' => $c->arm->value, 'research' => $research, 'verify' => $verify, 'stage' => $st, 'steps' => $this->langkah($k),
                'students' => $kids->map(fn (Student $s) => ['id' => $s->id, 'code' => $s->resp_code, 'ready' => (bool) ($s->activated_at && $s->assent_at && $s->verified_at && $s->parent_consent_at && $s->status === 'active'),
                    'verified' => (bool) $s->verified_at, 'parent' => (bool) $s->parent_consent_at, 'assent' => (bool) $s->assent_at,
                    'completed' => $progress->where('student_id', $s->id)->where('completed', true)->pluck('session_no')->values(),
                    'attended' => $progress->where('student_id', $s->id)->where('attended', true)->pluck('session_no')->values(),
                    'forms' => $research ? $forms->where('student_id', $s->id)->pluck('phase')->values() : [],
                    'sus' => $research && $surveys->contains('student_id', $s->id), 'response' => $research && $surveys->where('student_id', $s->id)->whereNotNull('followup_id')->isNotEmpty()])->values(),
                'records' => $logs->filter(fn ($l) => $research || $l->recorded_by === $u->id)->map(fn ($l) => ['session' => $l->session_no, 'kind' => $l->kind, 'pct' => $l->fidelity_percent, 'values' => $l->payload_json])->values()];
        }
        abort_unless(count($classes) > 0, 403);
        $items = json_decode((string) file_get_contents(resource_path('riset-v1.2.json')), true);

        return response()->json(['name' => $u->name, 'classes' => $classes, 'check' => $canResearch ? $items['L13'] : []])->header('Cache-Control', 'no-store');
    }

    public function tahap(Request $r, SchoolClass $kelas): JsonResponse
    {
        $u = $r->user();
        abort_unless($u && $this->peneliti($u, $kelas), 403);
        $d = $r->validate(['stage' => 'required|string', 'previous' => 'nullable|string']);

        return DB::transaction(function () use ($kelas, $d, $u) {
            $k = SchoolClass::lockForUpdate()->findOrFail($kelas->id);
            $flow = $this->langkah($k);
            $before = $k->research_stage ?? config('riset.kelas.'.$k->id);
            $idx = array_search($before, $flow, true);
            abort_unless($before === ($d['previous'] ?? null) && ($flow[$before === null ? 0 : ($idx === false ? -1 : $idx + 1)] ?? null) === $d['stage'], 409);
            DB::table('instrument_drafts')->whereIn('student_id', $k->students()->select('id'))->delete();
            $k->forceFill(['research_stage' => $d['stage']])->save();
            DB::table('audit_log')->insert(['user_id' => $u->id, 'action' => 'class.stage', 'target' => 'kelas:'.$k->id.':'.$d['stage'], 'created_at' => now()]);

            return response()->json(['stage' => $k->research_stage]);
        });
    }

    public function keputusan(Request $r, Student $student): JsonResponse
    {
        $u = $r->user();
        $k = $student->schoolClass;
        abort_unless($u && $k && Akses::punya($u, Role::ResearcherPii, $k), 403);
        $d = $r->validate(['choice' => 'required|in:verify,withdraw']);

        return DB::transaction(function () use ($student, $d, $u) {
            $s = Student::lockForUpdate()->findOrFail($student->id);
            abort_if($s->withdrawn_at !== null, 409);
            if ($d['choice'] === 'verify') {
                abort_if($s->verified_at !== null, 409);
                // Beberapa akun lama hanya menyimpan tanggal izin dalam bukti L02.
                // Salin waktu asli setelah petugas memeriksa satu bukti yang jelas.
                $proofs = ParentConsent::whereStudentId($s->id)->lockForUpdate()->limit(2)->get(['agreed_at']);
                $agreed = $proofs->first()?->agreed_at;
                abort_unless($proofs->count() === 1 && $agreed && ! $agreed->isFuture(), 422);
                $s->forceFill(['parent_consent_at' => $s->parent_consent_at ?? $agreed, 'verified_at' => now()])->save();
            } else {
                $s->forceFill(['withdrawn_at' => now(), 'status' => 'withdrawn'])->save();
                DB::table('instrument_drafts')->where('student_id', $s->id)->delete();
                $s->tokens()->delete();
            }
            DB::table('audit_log')->insert(['user_id' => $u->id, 'action' => 'participation.'.$d['choice'], 'target' => 'student:'.$s->id, 'created_at' => now()]);

            return response()->json(['ok' => true]);
        });
    }

    public function cabut(ExpertValidation $lembar): JsonResponse
    {
        Gate::authorize('viewResearch', Program::findOrFail($lembar->program_id));
        abort_unless((bool) ExpertValidation::whereKey($lembar->id)->where('status', 'pending')->whereNull('revoked_at')->update(['revoked_at' => now()]), 409);

        return response()->json(['ok' => true]);
    }

    public function progres(Request $r): JsonResponse
    {
        /** @var Student $s */
        $s = $r->user();
        abort_unless(PengukuranController::tahap($s) === 'belajar', 403);
        $d = $r->validate(['session' => 'required|integer|min:1|max:8', 'choices' => 'required|array|list|min:1', 'choices.*' => 'required|integer|min:0|max:4', 'minutes' => 'required|integer|min:0|max:180']);
        $num = (int) $d['session'];
        $quiz = SessionContent::where('session_number', $num)->first()->quiz_json ?? KontenSesiController::kontenBawaan($num)['quiz'];
        abort_unless(count($d['choices']) === count($quiz), 422);
        $correct = 0;
        foreach ($quiz as $i => $item) {
            abort_unless(isset($item['opsi'][$d['choices'][$i]]), 422);
            if ($item['benar'] === $d['choices'][$i]) {
                $correct++;
            }
        }

        return DB::transaction(function () use ($s, $num, $d, $correct, $quiz) {
            Student::lockForUpdate()->findOrFail($s->id);
            $p = SessionProgress::firstOrNew(['student_id' => $s->id, 'session_no' => $num]);
            if (! $p->completed) {
                $p->fill(['completed' => true, 'completed_at' => now(), 'quiz_score' => round(100 * $correct / count($quiz)), 'learning_minutes' => $d['minutes']])->save();
            }

            return response()->json(['completed' => true]);
        });
    }

    public function keterbacaan(Request $r, SchoolClass $kelas): JsonResponse
    {
        $u = $r->user();
        abort_unless($u && $this->peneliti($u, $kelas) && $kelas->cohort?->arm->value === 'pilot' && ($kelas->research_stage ?? config('riset.kelas.'.$kelas->id)) === 'L10', 403);
        $d = $r->validate(['session' => 'required|integer|min:1|max:8', 'notes' => 'required|array|list|size:3', 'notes.0' => 'required|integer|min:0|max:240', 'notes.1' => 'nullable|string|max:500', 'notes.2' => 'nullable|string|max:500']);

        return DB::transaction(function () use ($kelas, $u, $d) {
            SchoolClass::lockForUpdate()->findOrFail($kelas->id);
            $key = ['class_id' => $kelas->id, 'session_no' => $d['session'], 'kind' => 'L10'];
            abort_if(FidelityRecord::where($key)->exists(), 409);
            $row = FidelityRecord::create($key + ['recorded_by' => $u->id, 'payload_json' => $d]);

            return response()->json(['id' => $row->id], 201);
        });
    }

    public function observasi(Request $r, SchoolClass $kelas): JsonResponse
    {
        $u = $r->user();
        abort_unless($u && $kelas->cohort?->arm->value === 'experiment', 403);
        $research = $this->peneliti($u, $kelas);
        abort_unless($research || Akses::punya($u, Role::Facilitator, $kelas), 403);
        $d = $r->validate(['kind' => 'required|in:L13,L14', 'session' => 'required|integer|min:1|max:8', 'present' => 'present|array|list', 'present.*' => 'integer|distinct', 'checks' => 'sometimes|array|list|size:12', 'checks.*' => 'boolean', 'date' => 'required|date_format:Y-m-d', 'notes' => 'required|array', 'notes.*' => 'nullable|string|max:500']);
        $obs = $d['kind'] === 'L13';
        abort_if($obs && ! $research, 403);
        abort_if($obs && ! isset($d['checks']), 422);

        return DB::transaction(function () use ($d, $kelas, $obs, $u) {
            $k = SchoolClass::lockForUpdate()->findOrFail($kelas->id);
            abort_unless(($k->research_stage ?? config('riset.kelas.'.$k->id)) === 'belajar', 409);
            $ids = $k->students()->where('status', 'active')->whereNotNull('verified_at')->whereNotNull('assent_at')->whereNotNull('parent_consent_at')->whereNull('withdrawn_at')->orderBy('id')->lockForUpdate()->pluck('id')->all();
            abort_if((bool) array_diff($d['present'], $ids), 422);
            $key = ['class_id' => $k->id, 'session_no' => $d['session'], 'kind' => $d['kind']];
            abort_if(FidelityRecord::where($key)->exists(), 409);
            if (! $obs) {
                foreach ($ids as $id) {
                    SessionProgress::updateOrCreate(['student_id' => $id, 'session_no' => $d['session']], ['attended' => in_array($id, $d['present'], true)]);
                }
            }
            $d['total'] = count($ids);
            $rec = FidelityRecord::create($key + ['recorded_by' => $u->id, 'fidelity_percent' => $obs ? round(array_sum($d['checks']) / 12 * 100, 2) : null, 'payload_json' => $d]);

            return response()->json(['id' => $rec->id], 201);
        });
    }
}
