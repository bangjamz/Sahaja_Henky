<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Bukti persetujuan orang tua/wali (Informed Consent L02).
 * Seluruh identitas (nama orang tua, email, nama anak) disimpan terenkripsi.
 *
 * @property int $id
 * @property int $student_id
 * @property string $consent_code
 * @property string $parent_name_enc
 * @property string $parent_email_enc
 * @property string $student_name_enc
 * @property string $relation
 * @property string $school_name
 * @property string $class_name
 * @property string|null $ip_hash
 * @property Carbon $agreed_at
 */
class ParentConsent extends Model
{
    protected $fillable = [
        'student_id',
        'consent_code',
        'parent_name_enc',
        'parent_email_enc',
        'student_name_enc',
        'relation',
        'school_name',
        'class_name',
        'ip_hash',
        'agreed_at',
    ];

    protected function casts(): array
    {
        return [
            'parent_name_enc' => 'encrypted',
            'parent_email_enc' => 'encrypted',
            'student_name_enc' => 'encrypted',
            'agreed_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<Student, $this> */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
