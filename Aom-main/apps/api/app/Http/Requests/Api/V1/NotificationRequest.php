<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Notification;

class NotificationRequest extends BaseFormRequest
{
    /**
     * @return bool
     */
    public function authorize(): bool
    {
        if ($this->isMethod('GET') && $notificationId = $this->route('id')) {
            if (!Notification::where('id', $notificationId)->exists()) {
                abort(404, 'No Records Found');
            }
        }

        return true;
    }

    /**
     * @return array
     */
    public function rules(): array
    {
        return [];
    }
}

