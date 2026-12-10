<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MoodCheckin extends Model
{
    protected $fillable = ['student_id', 'level', 'tags_json', 'note_enc', 'client_id'];

    protected function casts(): array
    {
        return [
            'tags_json' => 'array',
            'note_enc' => 'encrypted',
        ];
    }

    /** @return BelongsTo<Student, $this> */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
