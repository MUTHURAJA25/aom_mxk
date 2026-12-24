<?php

namespace App\Http\Resources;

use App\Helper;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PasswordChangeRequestResource extends JsonResource
{
    /**
     * @param Request $request
     * @return array
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'email_id' => $this->email_id,
            'ip_address' => $this->ip_address,
            'approved_at' => Helper::displayDateFormat($this->approved_at),
            'status' => $this->status,
            'created_at' => Helper::displayDateFormat($this->created_at),
            'updated_at' => Helper::displayDateFormat($this->updated_at),
        ];
    }
}

