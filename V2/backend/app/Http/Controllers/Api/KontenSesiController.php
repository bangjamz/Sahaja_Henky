<?php

namespace App\Http\Controllers\Api;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\SessionContent;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Pengelolaan konten edukasi 8 sesi SAHAJA (WYSIWYG, gambar, kartu Fakta/Mitos, dan kuis).
 * Sumber tunggal untuk Aplikasi Siswa (S1) dan Layar Proyektor 16:9 (S2).
 */
class KontenSesiController extends Controller
{
    public function index(): JsonResponse
    {
        $tersimpan = SessionContent::query()->get()->keyBy('session_number');
        $daftar = [];

        for ($no = 1; $no <= 8; $no++) {
            $bawaan = self::kontenBawaan($no);
            /** @var SessionContent|null $row */
            $row = $tersimpan->get($no);

            $daftar[] = [
                'session_number' => $no,
                'title' => $row ? $row->title : $bawaan['title'],
                'summary' => $row->summary ?? $bawaan['summary'],
                'body_html' => $row->body_html ?? $bawaan['body_html'],
                'steps' => $row->steps_json ?? $bawaan['steps'],
                'myth_facts' => $row->myth_facts_json ?? $bawaan['myth_facts'],
                'quiz' => $row->quiz_json ?? $bawaan['quiz'],
                'updated_at' => $row?->updated_at?->toIso8601String(),
            ];
        }

        return response()->json(['sesi' => $daftar]);
    }

    public function show(int $nomor): JsonResponse
    {
        if ($nomor < 1 || $nomor > 8) {
            abort(404, 'Nomor sesi harus antara 1 sampai 8.');
        }

        $bawaan = self::kontenBawaan($nomor);
        /** @var SessionContent|null $row */
        $row = SessionContent::query()->where('session_number', $nomor)->first();

        return response()->json([
            'session_number' => $nomor,
            'title' => $row ? $row->title : $bawaan['title'],
            'summary' => $row->summary ?? $bawaan['summary'],
            'body_html' => $row->body_html ?? $bawaan['body_html'],
            'steps' => $row->steps_json ?? $bawaan['steps'],
            'myth_facts' => $row->myth_facts_json ?? $bawaan['myth_facts'],
            'quiz' => $row->quiz_json ?? $bawaan['quiz'],
            'updated_at' => $row?->updated_at?->toIso8601String(),
        ]);
    }

    public function update(Request $request, int $nomor): JsonResponse
    {
        $user = $this->pastikanEditor($request);

        if ($nomor < 1 || $nomor > 8) {
            abort(404, 'Nomor sesi harus antara 1 sampai 8.');
        }

        $data = $request->validate([
            'title' => ['required', 'string', 'min:3', 'max:160'],
            'summary' => ['nullable', 'string', 'max:1000'],
            'body_html' => ['nullable', 'string', 'max:50000'],
            'steps' => ['nullable', 'array', 'max:10'],
            'steps.*' => ['string', 'max:250'],
            'myth_facts' => ['nullable', 'array', 'max:20'],
            'myth_facts.*.pernyataan' => ['required_with:myth_facts', 'string', 'max:400'],
            'myth_facts.*.status' => ['required_with:myth_facts', 'string', 'in:Fakta,Mitos'],
            'myth_facts.*.penjelasan' => ['required_with:myth_facts', 'string', 'max:600'],
            'quiz' => ['nullable', 'array', 'list', 'min:1', 'max:20'],
            'quiz.*.pertanyaan' => ['required_with:quiz', 'string', 'max:400'],
            'quiz.*.opsi' => ['required_with:quiz', 'array', 'list', 'min:2', 'max:5'],
            'quiz.*.opsi.*' => ['string', 'max:250'],
            'quiz.*.benar' => ['required_with:quiz', 'integer', 'min:0', 'max:4'],
            'quiz.*.penjelasan' => ['required_with:quiz', 'string', 'max:600'],
        ]);

        foreach ($data['quiz'] ?? [] as $q) {
            abort_unless(isset($q['opsi'][$q['benar']]), 422);
        }
        $cleanHtml = $this->bersihkanHtml((string) ($data['body_html'] ?? ''));

        $row = SessionContent::query()->updateOrCreate(
            ['session_number' => $nomor],
            [
                'title' => trim((string) $data['title']),
                'summary' => isset($data['summary']) ? trim((string) $data['summary']) : null,
                'body_html' => $cleanHtml,
                'steps_json' => $data['steps'] ?? self::kontenBawaan($nomor)['steps'],
                'myth_facts_json' => $data['myth_facts'] ?? self::kontenBawaan($nomor)['myth_facts'],
                'quiz_json' => $data['quiz'] ?? self::kontenBawaan($nomor)['quiz'],
                'updated_by' => $user->id,
            ],
        );

        DB::table('audit_log')->insert([
            'user_id' => $user->id,
            'action' => 'content.session_updated',
            'target' => 'session:'.$nomor,
            'created_at' => now(),
        ]);

        return response()->json([
            'status' => 'tersimpan',
            'session_number' => $row->session_number,
            'title' => $row->title,
            'updated_at' => $row->updated_at?->toIso8601String(),
        ]);
    }

    public function unggahGambar(Request $request): JsonResponse
    {
        $this->pastikanEditor($request);

        $request->validate([
            'gambar' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $file = $request->file('gambar');
        if (! $file) {
            return response()->json(['pesan' => 'Berkas gambar tidak ditemukan.'], 422);
        }

        $folder = public_path('unggahan');
        if (! is_dir($folder)) {
            mkdir($folder, 0755, true);
        }

        $image = @getimagesize($file->getPathname());
        $ext = match ($image[2] ?? null) {
            IMAGETYPE_PNG => 'png',
            IMAGETYPE_JPEG => 'jpg',
            IMAGETYPE_WEBP => 'webp',
            default => abort(422, 'Format gambar tidak didukung.'),
        };
        $nama = 'sesi-'.date('Ymd-His').'-'.Str::lower(Str::random(6)).'.'.$ext;
        $file->move($folder, $nama);

        return response()->json([
            'url' => '/unggahan/'.$nama,
            'nama' => $nama,
        ], 201);
    }

    private function pastikanEditor(Request $request): User
    {
        /** @var User|null $user */
        $user = $request->user();
        if (! $user instanceof User) {
            abort(403);
        }

        $boleh = $user->roleAssignments()
            ->active()
            ->whereIn('role', [
                Role::SuperAdmin->value,
                Role::ProgramAdmin->value,
                Role::Researcher->value,
                Role::ResearcherPii->value,
                Role::ContentAuthor->value,
            ])
            ->exists();

        if (! $boleh) {
            abort(403, 'Hanya Admin, Peneliti, atau Penulis Konten yang dapat menyunting materi sesi.');
        }

        return $user;
    }

    private function bersihkanHtml(string $html): string
    {
        $tanpaScript = preg_replace('#<script\b[^>]*>.*?</script>#is', '', $html) ?? $html;
        $tanpaEvent = preg_replace('/\son[a-z]+\s*=\s*(?:"[^"]*"|\'[^\']*\'|[^\s>]+)/i', '', $tanpaScript) ?? $tanpaScript;

        return trim(strip_tags($tanpaEvent, '<p><br><b><strong><i><em><u><h2><h3><h4><ul><ol><li><blockquote><img><span><div>'));
    }

    /**
     * @return array{
     *   title: string,
     *   summary: string,
     *   body_html: string,
     *   steps: list<string>,
     *   myth_facts: list<array{pernyataan: string, status: string, penjelasan: string}>,
     *   quiz: list<array{pertanyaan: string, opsi: list<string>, benar: int, penjelasan: string}>
     * }
     */
    public static function kontenBawaan(int $no): array
    {
        return json_decode((string) file_get_contents(resource_path('sesi-v1.2.json')), true, flags: JSON_THROW_ON_ERROR)[$no - 1];
    }
}
