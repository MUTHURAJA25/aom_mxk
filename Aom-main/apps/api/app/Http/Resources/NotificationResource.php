<?php

namespace App\Http\Resources;

use App\Helper;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotificationResource extends JsonResource
{
    /**
     * @param Request $request
     * @return array
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'sender_id' => $this->sender_id,
            'object_id' => $this->object_id,
            'action' => $this->action,
            'message' => $this->message,
            'is_opened' => (bool) $this->is_opened,
            'created_at' => Helper::displayDateFormat($this->created_at),
        ];
    }
}
