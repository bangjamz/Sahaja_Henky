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

        $validasi->forceFill([
            'scores_json' => $tervalidasi['scores'],
            'notes' => $tervalidasi['notes'] ?? null,
            'status' => 'submitted',
            'submitted_at' => now(),
        ])->save();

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

        return ExpertValidation::query()->where('token_hash', $hash)->firstOrFail();
    }
}
