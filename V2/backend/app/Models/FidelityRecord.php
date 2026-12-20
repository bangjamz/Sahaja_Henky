<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** @property array<string,mixed>|null $payload_json */
class FidelityRecord extends Model
{
    protected $fillable = [
        'class_id',
        'session_no',
        'kind',
        'fidelity_percent',
        'payload_json',
        'recorded_by',
    ];

    protected function casts(): array
    {
        return [
            'fidelity_percent' => 'float',
            'payload_json' => 'array',
        ];
    }

    /** @return BelongsTo<SchoolClass, $this> */
    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'class_id');
    }

    /** @return BelongsTo<User, $this> */
    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
