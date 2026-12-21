<?php

namespace App\Http\Controllers\Api;

use App\Domain\Akses\Akses;
use App\Domain\Riset\SkoringInstrumen;
use App\Enums\Role;
use App\Models\FidelityRecord;
use App\Models\InstrumentSubmission;
use App\Models\SchoolClass;
use App\Models\SessionProgress;
use App\Models\Student;
use App\Models\UsabilitySurvey;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

final class PengukuranController
{
    private const VERSI = '1.2';

    public static function tahap(Student $s): string
    {
        $c = $s->schoolClass?->cohort;
        abort_unless($s->status === 'active' && ! $s->withdrawn_at && $s->verified_at && $s->parent_consent_at && $s->assent_at && $s->activated_at && $c && $c->status === 'active', 403);
        $t = $s->schoolClass->research_stage ?? config('riset.kelas.'.$s->class_id);
        $allowed = match ($c->arm->value) {
            'survey' => ['analysis'],
            'pilot' => ['pilot', 'belajar', 'sus', 'L10'],
            'control' => ['pretest', 'posttest'],
            'experiment' => ['pretest', 'belajar', 'posttest', 'sus', 'L12'],
            default => []
        };
        abort_unless(is_string($t) && in_array($t, $allowed, true), 403);
        if (in_array($t, ['belajar', 'posttest', 'sus'], true)) {
            $req = $c->arm->value === 'pilot' ? 'pilot' : ($t === 'sus' ? 'posttest' : 'pretest');
            abort_unless(InstrumentSubmission::whereStudentId($s->id)->where('instrument_version', self::VERSI)->where('phase', $req)->exists(), 403);
        }

        if (in_array($t, ['L10', 'L12'], true)) {
            abort_unless(UsabilitySurvey::whereStudentId($s->id)->where('phase', $t === 'L10' ? 'pilot' : 'posttest')->exists(), 403);
        }

        return $t;
    }

    /** @return list<array{string,string,list<string>}> */
    private function butir(string $t): array
    {
        $d = json_decode((string) file_get_contents(resource_path('riset-v1.2.json')), true, flags: JSON_THROW_ON_ERROR);

        return match ($t) {
            'L10','L12' => array_map(fn ($item) => [$item[0], $item[1], ['Sangat tidak setuju', 'Tidak setuju', 'Ragu-ragu', 'Setuju', 'Sangat setuju']], $d[$t]),
            'sus' => $d['sus'],'pilot' => array_slice($d['siswa'], 12),'belajar' => [],default => $d['siswa'],
        };
    }

    private function bukti(Student $s, string $t): ?string
    {
        if (in_array($t, ['L10', 'L12'], true)) {
            return UsabilitySurvey::whereStudentId($s->id)->first()?->followup_id;
        }
        $row = $t === 'sus' ? UsabilitySurvey::whereStudentId($s->id)->first() : InstrumentSubmission::whereStudentId($s->id)->where('phase', $t)->first();

        return $row?->client_id;
    }

    /** @param array<mixed> $raw */
    private function checkAnswers(string $t, array $raw): void
    {
        $items = $this->butir($t);

        abort_unless(array_is_list($raw) && count($raw) === count($items), 422);
        foreach ($items as $i => $item) {
            $v = $raw[$i];
            if ($v === null) {
                continue;
            }
            $values = $item[0] === 'A11' ? $v : [$v];
            abort_unless(is_array($values) && array_is_list($values) && count($values) > 0 && count($values) <= count($item[2]), 422);
            foreach ($values as $n) {
                abort_unless(is_int($n) && $n >= 1 && $n <= count($item[2]), 422);
            }
            abort_unless(count(array_unique($values)) === count($values), 422);
        }
    }

    public function draft(Request $r): JsonResponse
    {
        /** @var User|Student|null $student */
        $student = $r->user();
        abort_unless($student instanceof Student, 403);
        $data = $r->validate([
            'phase' => 'required|string', 'version' => 'required|string', 'client_id' => 'required|uuid',
            'answers' => 'required|array|list|max:100', 'comments' => 'present|array|list|max:5', 'comments.*' => 'nullable|string|max:500',
            'pos' => 'required|integer|min:0', 'marks' => 'present|array|list|max:100', 'marks.*' => 'integer|min:0|distinct',
            'revision' => 'required|uuid', 'base' => 'present|nullable|uuid',
        ]);

        return DB::transaction(function () use ($student, $data) {
            SchoolClass::whereKey($student->class_id)->sharedLock()->firstOrFail();
            $s = Student::lockForUpdate()->findOrFail($student->id);
            $t = self::tahap($s);
            abort_unless($t !== 'belajar' && $t === $data['phase'] && $data['version'] === self::VERSI && ! $this->bukti($s, $t), 409);
            $this->checkAnswers($t, $data['answers']);
            abort_unless(max([$data['pos'], ...$data['marks']]) < count($data['answers']) && count($data['comments']) === match ($t) {
                'L10' => 5,'L12' => 2,default => 0
            }, 422);
            $current = DB::table('instrument_drafts')->where('student_id', $s->id)->value('revision');
            if ($current !== $data['revision']) {
                abort_unless($current === $data['base'], 409);
                DB::table('instrument_drafts')->updateOrInsert(['student_id' => $s->id], ['revision' => $data['revision'], 'ciphertext' => encrypt($data), 'updated_at' => now()]);
            }

            return response()->json(['revision' => $data['revision']]);
        });
    }

    public function baca(Request $r): JsonResponse
    {
        /** @var User|Student|null $s */
        $s = $r->user();
        abort_unless($s instanceof Student, 403);
        $phase = self::tahap($s);
        $done = $this->bukti($s, $phase) !== null;

        $scope = 'instrument:'.$s->id.':'.$s->class_id.':'.$phase.':'.self::VERSI;
        $cipher = $done || $phase === 'belajar' ? null : DB::table('instrument_drafts')->where('student_id', $s->id)->value('ciphertext');
        $draft = $cipher ? decrypt($cipher) : null;

        return response()->json(['scope' => hash_hmac('sha256', $scope, config('app.key')), 'device_key' => $done ? null : base64_encode(hash_hmac('sha256', 'device:'.$scope, config('app.key'), true)), 'draft' => $draft && $draft['phase'] === $phase && $draft['version'] === self::VERSI ? $draft : null, 'prompts' => in_array($phase, ['L10', 'L12'], true) ? json_decode((string) file_get_contents(resource_path('riset-v1.2.json')), true)[$phase.'Open'] : [],
            'progress' => $phase === 'belajar' ? SessionProgress::whereStudentId($s->id)->where('completed', true)->pluck('session_no') : [],
            'version' => self::VERSI, 'phase' => $phase, 'done' => $done, 'items' => $done ? [] : $this->butir($phase)])->header('Cache-Control', 'no-store');
    }

    public function kirim(Request $r): JsonResponse
    {
        /** @var User|Student|null $u */
        $u = $r->user();
        abort_unless($u instanceof Student, 403);
        $data = $r->validate(['phase' => 'required|string', 'version' => 'required|string', 'client_id' => 'required|uuid', 'answers' => 'required|array', 'comments' => 'sometimes|array|list|max:5', 'comments.*' => 'nullable|string|max:500']);

        return DB::transaction(function () use ($u, $data) {
            SchoolClass::whereKey($u->class_id)->sharedLock()->firstOrFail();
            $s = Student::query()->lockForUpdate()->findOrFail($u->id);
            $t = self::tahap($s);
            abort_unless($t !== 'belajar' && $t === $data['phase'] && $data['version'] === self::VERSI, 409);
            $client = $data['client_id'];
            $prev = $this->bukti($s, $t);
            if ($prev !== null) {
                abort_unless($prev === $client, 409);

                return response()->json(['receipt' => $prev]);
            }
            $this->checkAnswers($t, $data['answers']);
            $raw = $data['answers'];
            $items = $this->butir($t);
            DB::table('instrument_drafts')->where('student_id', $s->id)->delete();
            $base = ['student_id' => $s->id, 'phase' => $t, 'client_id' => $client, 'submitted_at' => now()];
            if (in_array($t, ['L10', 'L12'], true)) {
                $comments = $data['comments'] ?? [];
                abort_unless(count($comments) === ($t === 'L10' ? 5 : 2), 422);
                $mean = in_array(null, $raw, true) ? null : round(array_sum($raw) / count($raw), 2);
                $survey = UsabilitySurvey::whereStudentId($s->id)->firstOrFail();
                $survey->forceFill(['followup_id' => $client, 'followup' => ['form' => $t, 'responses' => $raw, 'comments' => $comments]] +
                ($t === 'L10' ? ['readability_score' => $mean] : ['response_items_json' => $raw, 'response_mean' => $mean]))->save();
            } elseif ($t === 'sus') {
                $base['phase'] = $s->schoolClass?->cohort?->arm->value === 'pilot' ? 'pilot' : 'posttest';
                UsabilitySurvey::create($base + ['sus_items_json' => $raw, 'sus_score' => in_array(null, $raw, true) ? null : SkoringInstrumen::skorSus($raw)]);
            } else {
                $pg = array_slice($raw, -37, 27);
                $sk = array_slice($raw, -10);
                $b = SkoringInstrumen::skorPengetahuan($pg);
                $c = SkoringInstrumen::skorSikap($sk);
                InstrumentSubmission::create($base + ['instrument_version' => self::VERSI,
                    'demographics_json' => $t === 'pilot' ? null : array_combine(array_column(array_slice($items, 0, 12), 0), array_slice($raw, 0, 12)),
                    'stdkq_answers_json' => $pg, 'stdkq_scores_json' => $b['scores'], 'stdkq_total' => $b['total'], 'stdkq_category' => $b['category'],
                    'attitude_answers_json' => $sk, 'attitude_scores_json' => $c['scores'], 'attitude_total' => $c['total'], 'attitude_category' => $c['category']]);
            }

            return response()->json(['receipt' => $client], 201);
        });
    }

    public function catat(Request $r): JsonResponse
    {
        /** @var User|Student|null $u */
        $u = $r->user();
        $d = $r->validate(['class_id' => 'required|integer', 'session_no' => 'required|integer|between:1,8', 'catatan' => 'required|string|max:2000']);
        $k = SchoolClass::findOrFail($d['class_id']);
        abort_unless($u instanceof User && Akses::punya($u, [Role::Facilitator, Role::Researcher], $k) && $k->cohort?->arm->value === 'experiment' && ($k->research_stage ?? config('riset.kelas.'.$k->id)) === 'belajar', 403);

        return DB::transaction(function () use ($k, $d, $u) {
            SchoolClass::whereKey($k->id)->lockForUpdate()->firstOrFail();
            $key = ['class_id' => $k->id, 'session_no' => $d['session_no'], 'kind' => 'L14', 'recorded_by' => $u->id];
            $row = FidelityRecord::where($key)->first();
            if ($row) {
                abort_unless($row->payload_json === ['catatan' => $d['catatan']], 409);
            } else {
                $row = FidelityRecord::create($key + ['payload_json' => ['catatan' => $d['catatan']]]);
            }

            return response()->json(['id' => $row->id], 201);
        });
    }
}
