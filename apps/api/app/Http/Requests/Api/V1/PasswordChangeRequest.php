<?php

namespace App\Http\Requests\Api\V1;

use App\Models\User;
use Illuminate\Validation\Rule;

class PasswordChangeRequest extends BaseFormRequest
{
    /**
     * @return bool
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array
     */
    public function storeRules(): array
    {
        return [
            'email_id' => [
                'required',
                'string',
                'email',
                Rule::exists(User::class, 'email'),
            ],
        ];
    }

    /**
     * @return array
     */
    public function updateRules(): array
    {
        return [
            'email' => [
                'required',
                'string',
                'email',
                Rule::exists(User::class, 'email'),
            ],
            'password' => [
                'required',
                'string',
                'min:6',
            ],
        ];
    }

    /**
     * @return array
     */
    public function messages(): array
    {
        return [
            'email_id.required' => 'The email id field is required.',
            'email_id.email' => 'Please provide a valid email format.',
            'email_id.exists' => 'Invalid email id',
            'email.required' => 'The email field is required.',
            'email.exists' => 'Invalid email id',
            'password.required' => 'The password field is required.',
        ];
    }
}

