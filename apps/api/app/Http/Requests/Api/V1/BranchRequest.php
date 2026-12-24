<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Branch;
use Illuminate\Validation\Rule;

class BranchRequest extends BaseFormRequest
{
    public function authorize(): bool
    {
        if ($this->isMethod('PUT') || $this->isMethod('PATCH') || $this->isMethod('DELETE')) {
            $branchId = $this->route('id');
            if (!Branch::where('id', $branchId)->exists()) {
                abort(404, 'No Records Found');
            }
        }

        return true;
    }

    public function rules(): array
    {
        if ($this->isMethod('DELETE')) {
            return [];
        }

        return $this->isMethod('POST') ? $this->storeRules() : $this->updateRules();
    }

    public function storeRules(): array
    {
        return [
            'branch_name' => [
                'required',
                'string',
                'max:50',
                Rule::unique(Branch::class, 'branch_name'),
            ],
        ];
    }

    public function updateRules(): array
    {
        $branchId = $this->route('id');

        return [
            'branch_name' => [
                'sometimes',
                'required',
                'string',
                'max:50',
                Rule::unique(Branch::class, 'branch_name')->ignore($branchId),
            ],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}

