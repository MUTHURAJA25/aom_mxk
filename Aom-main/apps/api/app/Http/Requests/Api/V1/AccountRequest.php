<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Bank;
use App\Models\Role;
use Closure;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Exists;

class AccountRequest extends BaseFormRequest
{
    public function authorize(): bool
    {
        return true; // authorization handled by route middleware
    }

    /**
     * @return array[]
     */
    public function storeRules(): array
    {
        return [
            'entity_name' => ['required', 'string', 'max:100'],
            'entity_type' => ['required', 'string', Rule::in(config('constants.entity_types'))],
            'bank_id' => ['required', 'numeric', 'exists:banks,id'],
            'services' => ['required', 'string', 'max:50'],
            'tsp' => ['max:50'],
            'branch_id' => ['bail', 'required', 'numeric', 'exists:branches,id', $this->bankBranchRule()],
            'assigned_by' => ['required', 'numeric', $this->internalUserRule()],
        ];
    }

    /**
     * @return array[]
     */
    public function updateRules(): array
    {
        return [
            'entity_name' => ['string', 'max:100'],
            'entity_type' => ['string', Rule::in(config('constants.entity_types'))],
            'bank_id' => ['numeric', 'exists:banks,id'],
            'services' => ['string', 'max:50'],
            'tsp' => ['max:50'],
            'branch_id' => ['bail', 'numeric', 'exists:branches,id', $this->bankBranchRule()],
            'assigned_by' => ['numeric', $this->internalUserRule()],
        ];
    }

    /**
     * @return Exists
     */
    private function internalUserRule(): Exists
    {
        return Rule::exists('users', 'id')->where('role_id', Role::where('slug', 'internal')->value('id'));
    }

    /**
     * @return Closure
     */
    private function bankBranchRule(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            $bank = Bank::find($this->input('bank_id'))?->branch_id ?? [];

            if (!in_array((int) $value, $bank)) {
                $fail('Selected branch does not belongs to the selected bank.');
            }
        };
    }

    /**
     * @return array
     */
    public function messages(): array
    {
        return [
            'assigned_by.exists' => 'Assigned user is not an internal user.',
        ];
    }
}
