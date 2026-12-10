<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Konten edukasi per sesi (1 sampai 8) yang dapat disunting lewat editor WYSIWYG di S2
 * dan otomatis ditampilkan pada aplikasi siswa (S1) serta Layar Proyektor 16:9.
 *
 * @property int $id
 * @property int $session_number
 * @property string $title
 * @property string|null $summary
 * @property string|null $body_html
 * @property array<int, string>|null $steps_json
 * @property array<int, array<string, mixed>>|null $myth_facts_json
 * @property array<int, array<string, mixed>>|null $quiz_json
 * @property int|null $updated_by
 */
class SessionContent extends Model
{
    protected $fillable = [
        'session_number',
        'title',
        'summary',
        'body_html',
        'steps_json',
        'myth_facts_json',
        'quiz_json',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'steps_json' => 'array',
            'myth_facts_json' => 'array',
            'quiz_json' => 'array',
        ];
    }
}
