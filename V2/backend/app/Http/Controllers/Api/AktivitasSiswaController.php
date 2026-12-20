<?php

namespace App\Http\Controllers\Api;

use App\Domain\Akses\Akses;
use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\Escalation;
use App\Models\ForumPost;
use App\Models\HelpRequest;
use App\Models\MoodCheckin;
use App\Models\SchoolClass;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Endpoint operasional siswa (S1): Cek Perasaan, tombol Aku ingin bicara dengan guru,
 * dan kirim postingan Forum Kelas (selalu masuk status pending pra-moderasi).
 */
class AktivitasSiswaController extends Controller
{
    public function simpanPerasaan(Request $request): JsonResponse
    {
        /** @var Student $siswa */
        $siswa = $request->user();

        $tervalidasi = $request->validate([
            'level' => ['required', 'integer', 'min:1', 'max:5'],
            'tags' => ['nullable', 'array', 'max:6'],
            'tags.*' => ['string', 'max:40'],
            'note' => ['nullable', 'string', 'max:500'],
            'client_id' => ['required', 'string', 'max:80'],
        ]);

        $catatan = MoodCheckin::query()->firstOrCreate(
            ['client_id' => $tervalidasi['client_id']],
            [
                'student_id' => $siswa->id,
                'level' => $tervalidasi['level'],
                'tags_json' => $tervalidasi['tags'] ?? [],
                'note_enc' => $tervalidasi['note'] ?? null,
            ],
        );

        return response()->json([
            'data' => [
                'id' => $catatan->id,
                'level' => $catatan->level,
                'client_id' => $catatan->client_id,
            ],
        ], 201);
    }

    public function mintaBicaraGuru(Request $request): JsonResponse
    {
        /** @var Student $siswa */
        $siswa = $request->user();

        return DB::transaction(function () use ($siswa) {
            Student::whereKey($siswa->id)->lockForUpdate()->firstOrFail();
            $existing = HelpRequest::where('student_id', $siswa->id)->where('status', 'open')->first();
            if ($existing) {
                return response()->json(['data' => ['id' => $existing->id, 'status' => 'open']]);
            }
            $permintaan = HelpRequest::query()->create([
                'student_id' => $siswa->id,
                'status' => 'open',
            ]);

            // Otomatis membuat eskalasi tingkat merah (L15) untuk respons Guru BK hari yang sama.
            Escalation::query()->create([
                'student_id' => $siswa->id,
                'source' => 'help_request',
                'source_id' => $permintaan->id,
                'level' => 'red',
                'status' => 'open',
            ]);

            return response()->json([
                'data' => [
                    'id' => $permintaan->id,
                    'status' => $permintaan->status,
                ],
            ], 201);
        });
    }

    public function bantuanKelas(Request $request, SchoolClass $kelas): JsonResponse
    {
        $user = $request->user();
        abort_unless($user && Akses::punya($user, Role::Counselor, $kelas), 403);
        $requests = HelpRequest::whereIn('student_id', $kelas->students()->select('id'))->where('status', 'open');
        if ($request->isMethod('post')) {
            $id = $request->validate(['id' => 'required|integer'])['id'];

            return DB::transaction(function () use ($id, $requests, $user) {
                $row = $requests->whereKey($id)->lockForUpdate()->firstOrFail();
                $data = ['handled_by' => $user->id, 'status' => 'handled', 'handled_at' => now()];
                $row->update($data);
                Escalation::where('source', 'help_request')->where('source_id', $row->id)->update($data);

                return response()->json(['ok' => true]);
            });
        }

        return response()->json(['data' => $requests->oldest()->get()->map(fn (HelpRequest $h) => ['id' => $h->id, 'kode' => $h->student?->resp_code, 'waktu' => $h->created_at])])->header('Cache-Control', 'no-store');
    }

    public function kirimForum(Request $request): JsonResponse
    {
        /** @var Student $siswa */
        $siswa = $request->user();

        $tervalidasi = $request->validate([
            'body' => ['required', 'string', 'min:3', 'max:1000'],
            'client_id' => ['required', 'string', 'max:80'],
        ]);

        // Blokir pola data pribadi (nomor HP, akun medsos) sesuai PRD bagian A9.
        if (preg_match('/(\+62|08\d{7,}|@\w{3,}|wa\.me|instagram\.com)/i', (string) $tervalidasi['body']) === 1) {
            return response()->json([
                'message' => 'Jangan tulis nomor HP atau akun media sosial supaya datamu tetap aman.',
            ], 422);
        }

        $post = ForumPost::query()->firstOrCreate(
            ['client_id' => $tervalidasi['client_id']],
            [
                'class_id' => $siswa->class_id,
                'student_id' => $siswa->id,
                'body' => $tervalidasi['body'],
                'status' => 'pending',
            ],
        );

        return response()->json([
            'data' => [
                'id' => $post->id,
                'status' => $post->status,
            ],
        ], 201);
    }
}
