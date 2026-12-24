<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\ValidationException;

abstract class BaseFormRequest extends FormRequest
{
    /**
     * @return array
     */
    public function rules()
    {
        if ($this->isMethod('DELETE')) {
            return [];
        }

        return $this->isMethod('POST') ? $this->storeRules() : $this->updateRules();
    }

    /**
     * @return void
     * @throws ValidationException
     */
    protected function passedValidation(): void
    {
        $allowedFields = array_keys($this->rules());
        $cleanAllowed = array_map(fn($key) => explode('.', $key)[0], $allowedFields);
        $invalidKeys = array_diff(array_keys($this->all()), $cleanAllowed);

        if (!empty($invalidKeys)) {
            throw ValidationException::withMessages([
                'fields' => ['The following fields are not allowed: ' . implode(', ', $invalidKeys)],
            ]);
        }
    }
}
