<?php
namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Http\Request;
use App\Helper;

class AccountResource extends JsonResource
{
    /**
     * @param Request $request
     * @return array
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'entity_name' => $this->entity_name,
            'entity_type' => $this->entity_type,
            'bank_name' => $this->bank?->bank_name,
            'tsp' => $this->tsp,
            'services' => $this->services,
            'branch_name' => $this->branch?->branch_name,
            'assigned_by' => $this->assignedBy?->name,
            'created_by' => $this->createdBy?->name,
            'status' => $this->status,
            'created_at' => Helper::requestDateFormat($this->created_at),
        ];
    }
}
