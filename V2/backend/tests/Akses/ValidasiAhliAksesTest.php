<?php

use App\Models\ExpertValidation;
use App\Models\Program;

// Portal validasi ahli berbasis token (L07, L08, L09 CVI).

beforeEach(function () {
    $this->program = Program::factory()->create();
    $this->tokenMentah = 'token-validasi-contoh-2026';
    $this->validasi = ExpertValidation::query()->create([
        'program_id' => $this->program->id,
        'validator_code' => 'V-CVI-01',
        'instrument_code' => 'L09',
        'expertise' => 'Kesehatan Reproduksi Remaja',
        'token_hash' => hash('sha256', $this->tokenMentah),
        'status' => 'pending',
        'max_scale' => 4,
    ]);
});

it('mengembalikan 404 untuk token validasi yang tidak cocok', function () {
    $this->getJson('/api/validasi-ahli/token-salah')->assertNotFound();
    $this->postJson('/api/validasi-ahli/token-salah', ['scores' => array_fill(0, 37, 4)])->assertNotFound();
});

it('mengizinkan validator membaca lembar validasi dan mengirim skor sekali saja', function () {
    $this->getJson("/api/validasi-ahli/{$this->tokenMentah}")
        ->assertOk()
        ->assertJsonPath('data.validator_code', 'V-CVI-01')
        ->assertJsonPath('data.instrument_code', 'L09')
        ->assertJsonPath('data.status', 'pending')
        ->assertJsonMissingPath('data.token_hash');

    $this->postJson("/api/validasi-ahli/{$this->tokenMentah}", [
        'scores' => array_fill(0, 37, 4), 'clarity' => array_fill(0, 37, 'J'),
        'notes' => '[CONTOH] Semua butir relevan untuk siswa SMP.',
    ])
        ->assertOk()
        ->assertJsonPath('data.status', 'submitted');

    // Kirim kedua kali harus ditolak dengan 409 agar penilaian tidak tertimpa.
    $this->postJson("/api/validasi-ahli/{$this->tokenMentah}", [
        'scores' => array_fill(0, 37, 1),
    ])->assertStatus(409);
});
