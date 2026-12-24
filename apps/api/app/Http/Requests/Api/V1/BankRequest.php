<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Bank;
use App\Models\Branch;
use Illuminate\Validation\Rule;

class BankRequest extends BaseFormRequest
{
    public function authorize()
    {
        if ($this->isMethod('PUT') || $this->isMethod('PATCH') || $this->isMethod('DELETE')) {
            $bankId = $this->route('id');
            if (!Bank::where('id', $bankId)->exists()) {
                abort(404, 'No Records Found');
            }
        }

        return true;
    }

    public function storeRules()
    {
        return [
            'bank_name' => [
                'required',
                'string',
                'max:100',
                Rule::unique(Bank::class, 'bank_name'),
            ],
            'branch_id' => ['required', 'array', 'min:1'],
            'branch_id.*' => ['integer', Rule::exists(Branch::class, 'id')],
        ];
    }

    public function updateRules()
    {
        $bankId = $this->route('id');

        return [
            'bank_name' => [
                'sometimes',
                'required',
                'string',
                'max:100',
                Rule::unique(Bank::class, 'bank_name')->ignore($bankId),
            ],
            'branch_id' => ['sometimes', 'required', 'array', 'min:1'],
            'branch_id.*' => ['integer', Rule::exists(Branch::class, 'id')],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}

