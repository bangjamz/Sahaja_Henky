<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SimpanValidasiAhliRequest extends FormRequest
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
            'scores' => ['required', 'array', 'list', 'min:1'],
            'scores.*' => ['required', 'integer', 'min:1', 'max:4'],
            'clarity' => ['sometimes', 'array', 'list', 'size:37'], 'clarity.*' => ['required', 'in:J,TJ'],
            'notes' => ['nullable', 'string', 'max:3000'],
        ];
    }
}
