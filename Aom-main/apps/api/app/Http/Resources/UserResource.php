<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Http\Request;
use App\Helper;

class UserResource extends JsonResource
{
    /**
     * @param Request $request
     * @return array
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'user_type' => $this->role?->slug,
            'status' => $this->is_active,
            'joined' => Helper::userDateFormat($this->created_at),
            'last_login' => Helper::loginDateFormat($this->tokens()->latest('id')->value('created_at')),
        ];
    }
}
