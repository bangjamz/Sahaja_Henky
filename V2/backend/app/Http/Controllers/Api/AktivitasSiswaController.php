<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Escalation;
use App\Models\ForumPost;
use App\Models\HelpRequest;
use App\Models\MoodCheckin;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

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
