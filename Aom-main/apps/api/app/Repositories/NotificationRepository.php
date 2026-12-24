<?php

namespace App\Repositories;

use App\Models\Notification;

class NotificationRepository extends BaseRepository
{
    protected string $orderBy = 'id';
    protected string $sortBy = 'desc';

    public function __construct(Notification $model)
    {
        parent::__construct($model);
    }

    /**
     * @param int $id
     * @param int $userId
     * @return Notification
     */
    public function markAsReadForUser(int $id, int $userId): Notification
    {
        $notification = $this->model
            ->where('id', $id)
            ->where('receiver_id', $userId)
            ->first();

        if (!$notification) {
            abort(404, 'No Records Found');
        }

        $notification->update(['is_opened' => 1]);

        return $notification->fresh();
    }
}
