<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Escalation;
use App\Models\ForumPost;
use App\Models\SchoolClass;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

/**
 * Endpoint moderasi forum kelas dan tindak lanjut eskalasi L15 untuk staf (S2).
 */
class ModerasiController extends Controller
{
    public function antreanKelas(SchoolClass $kelas): JsonResponse
    {
        Gate::authorize('view', $kelas);

        $posts = ForumPost::query()
            ->where('class_id', $kelas->id)
            ->with('student:id,pseudonym,avatar')
            ->latest()
            ->get()
            ->map(fn (ForumPost $p): array => [
                'id' => $p->id,
                'pseudonym' => $p->student?->pseudonym,
                'body' => $p->body,
                'status' => $p->status,
                'created_at' => $p->created_at?->toIso8601String(),
            ]);

        return response()->json(['data' => $posts]);
    }

    public function putuskanPost(Request $request, ForumPost $post): JsonResponse
    {
        /** @var SchoolClass $kelas */
        $kelas = $post->schoolClass()->firstOrFail();
        Gate::authorize('view', $kelas);

        /** @var User $staf */
        $staf = $request->user();
        $tervalidasi = $request->validate([
            'decision' => ['required', 'string', 'in:approved,rejected,escalated'],
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        $post->forceFill([
            'status' => $tervalidasi['decision'],
            'moderated_by' => $staf->id,
            'moderated_at' => now(),
            'reject_reason' => $tervalidasi['reason'] ?? null,
        ])->save();

        if ($tervalidasi['decision'] === 'escalated') {
            Escalation::query()->create([
                'student_id' => $post->student_id,
                'source' => 'forum_post',
                'source_id' => $post->id,
                'level' => 'yellow',
                'status' => 'open',
                'note' => $tervalidasi['reason'] ?? null,
            ]);
        }

        return response()->json([
            'data' => [
                'id' => $post->id,
                'status' => $post->status,
            ],
        ]);
    }
}
