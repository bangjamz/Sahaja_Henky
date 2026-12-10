<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BuatUndanganValidasiRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'validator_code' => ['required', 'string', 'max:30'],
            'instrument_code' => ['required', 'string', 'in:L07,L08,L09'],
            'expertise' => ['required', 'string', 'max:120'],
            'max_scale' => ['sometimes', 'integer', 'min:4', 'max:5'],
        ];
    }
}
