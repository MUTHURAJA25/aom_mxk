<?php

namespace App\Http\Resources;

use App\Helper;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BankResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'bank_name' => $this->bank_name,
            'branches' => $this->branches(),
            'is_active' => (bool) $this->is_active,
            'created_at' => Helper::displayDateFormat($this->created_at),
            'updated_at' => Helper::displayDateFormat($this->updated_at),
        ];
    }
}

