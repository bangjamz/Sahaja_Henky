<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property array<string, int>|null $scores_json
 * @property Carbon|null $submitted_at
 */
class ExpertValidation extends Model
{
    protected $fillable = [
        'program_id',
        'validator_code',
        'instrument_code',
        'expertise',
        'token_hash',
        'status',
        'max_scale',
        'scores_json',
        'notes',
        'submitted_at',
    ];

    protected $hidden = ['token_hash'];

    protected function casts(): array
    {
        return [
            'scores_json' => 'array',
            'submitted_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<Program, $this> */
    public function program(): BelongsTo
    {
        return $this->belongsTo(Program::class);
    }
}
