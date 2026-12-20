<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SimpanValidasiAhliRequest;
use App\Models\ExpertValidation;
use Illuminate\Http\JsonResponse;

/**
 * Portal validasi ahli berbasis token (L07 Materi, L08 Media, L09 CVI).
 * Tidak pernah menampilkan atau mengakses data siswa.
 */
class ValidasiAhliController extends Controller
{
    public function show(string $token): JsonResponse
    {
        $validasi = $this->cariDariToken($token);

        return response()->json([
            'data' => [
                'validator_code' => $validasi->validator_code,
                'instrument_code' => $validasi->instrument_code,
                'expertise' => $validasi->expertise,
                'items' => json_decode((string) file_get_contents(resource_path('riset-v1.2.json')), true)[$validasi->instrument_code],
                'max_scale' => $validasi->max_scale,
                'status' => $validasi->status,
                'submitted_at' => $validasi->submitted_at?->toIso8601String(),
            ],
        ]);
    }

    public function submit(SimpanValidasiAhliRequest $request, string $token): JsonResponse
    {
        $validasi = $this->cariDariToken($token);

        if ($validasi->status === 'submitted') {
            return response()->json([
                'message' => 'Lembar validasi ini sudah pernah dikirim dan terkunci.',
            ], 409);
        }

        /** @var array<string, mixed> $tervalidasi */
        $tervalidasi = $request->validated();

        $n = match ($validasi->instrument_code) {
            'L07' => 23,'L08' => 24,'L09' => 37,default => 0
        };
        abort_unless(count($tervalidasi['scores']) === $n && $validasi->max_scale == 4, 422);
        if ($n === 37) {
            abort_unless(isset($tervalidasi['clarity']), 422);
            $tervalidasi['notes'] = json_encode(['clarity' => $tervalidasi['clarity'], 'notes' => $tervalidasi['notes'] ?? null], JSON_THROW_ON_ERROR);
        }
        $ids = array_column(json_decode((string) file_get_contents(resource_path('riset-v1.2.json')), true)[$validasi->instrument_code], 0);
        abort_unless(ExpertValidation::whereKey($validasi->id)->where('status', 'pending')->whereNull('revoked_at')->update([
            'scores_json' => json_encode(array_combine($ids, $tervalidasi['scores']), JSON_THROW_ON_ERROR),
            'notes' => $tervalidasi['notes'] ?? null,
            'status' => 'submitted',
            'submitted_at' => now(),
        ]) === 1, 409);
        $validasi->refresh();

        return response()->json([
            'data' => [
                'validator_code' => $validasi->validator_code,
                'instrument_code' => $validasi->instrument_code,
                'status' => $validasi->status,
                'submitted_at' => $validasi->submitted_at?->toIso8601String(),
            ],
        ]);
    }

    private function cariDariToken(string $token): ExpertValidation
    {
        $hash = hash('sha256', $token);

        return ExpertValidation::query()->where('token_hash', $hash)->whereNull('revoked_at')->where('created_at', '>=', now()->subDays(14))->firstOrFail();
    }
}
