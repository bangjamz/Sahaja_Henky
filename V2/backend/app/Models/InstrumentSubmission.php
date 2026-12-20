<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property Carbon|null $started_at
 * @property Carbon $submitted_at
 * @property array<string, mixed>|null $demographics_json
 * @property array<int, int|null>|null $stdkq_answers_json
 * @property array<int, int|null>|null $stdkq_scores_json
 * @property array<int, int|null>|null $attitude_answers_json
 * @property array<int, int|null>|null $attitude_scores_json
 * @property array<string, mixed>|null $risk_factors_json
 */
class InstrumentSubmission extends Model
{
    protected $fillable = [
        'student_id',
        'phase',
        'instrument_version',
        'started_at',
        'submitted_at',
        'duration_minutes',
        'display_class',
        'client_id',
        'demographics_json',
        'stdkq_answers_json',
        'stdkq_scores_json',
        'stdkq_total',
        'stdkq_category',
        'attitude_answers_json',
        'attitude_scores_json',
        'attitude_total',
        'attitude_category',
        'risk_factors_json',
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'submitted_at' => 'datetime',
            'demographics_json' => 'array',
            'stdkq_answers_json' => 'array',
            'stdkq_scores_json' => 'array',
            'attitude_answers_json' => 'array',
            'attitude_scores_json' => 'array',
            'risk_factors_json' => 'array',
        ];
    }

    /** @return BelongsTo<Student, $this> */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
