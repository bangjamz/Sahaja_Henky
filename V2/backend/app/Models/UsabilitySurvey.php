<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property array<int, int|null>|null $sus_items_json
 * @property array<string,mixed>|null $followup
 * @property array<int, int|null>|null $response_items_json
 * @property Carbon $submitted_at
 */
class UsabilitySurvey extends Model
{
    protected $fillable = [
        'student_id',
        'phase',
        'sus_items_json',
        'sus_score',
        'readability_score',
        'response_items_json',
        'response_mean',
        'suggestion_text',
        'client_id',
        'submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'sus_items_json' => 'array',
            'response_items_json' => 'array',
            'sus_score' => 'float',
            'readability_score' => 'float',
            'response_mean' => 'float',
            'submitted_at' => 'datetime', 'followup' => 'array',
        ];
    }

    /** @return BelongsTo<Student, $this> */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
