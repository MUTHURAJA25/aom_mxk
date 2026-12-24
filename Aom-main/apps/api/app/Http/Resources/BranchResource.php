<?php

namespace App\Http\Resources;

use App\Helper;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BranchResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'branch_name' => $this->branch_name,
            'is_active' => (bool) $this->is_active,
            'created_at' => Helper::displayDateFormat($this->created_at),
            'updated_at' => Helper::displayDateFormat($this->updated_at),
        ];
    }
}

