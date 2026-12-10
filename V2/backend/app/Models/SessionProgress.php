<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SessionProgress extends Model
{
    protected $table = 'session_progresses';

    protected $fillable = [
        'student_id',
        'session_no',
        'attended',
        'completed',
        'quiz_score',
        'learning_minutes',
        'forum_posts_count',
        'mode',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'attended' => 'boolean',
            'completed' => 'boolean',
            'completed_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<Student, $this> */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
