<?php

namespace App\Services;

use App\Models\Account;
use App\Models\Notification;
use App\Models\User;
use App\Repositories\NotificationRepository;
use App\Repositories\UserRepository;
use App\Traits\NotificationMessageTrait;

class NotificationService
{
    use NotificationMessageTrait;

    public function __construct(
        private readonly NotificationRepository $notificationRepository,
        private readonly UserRepository $userRepository
    ) {}

    /**
     * @param int $userId
     * @return mixed
     */
    public function getUserNotifications(int $userId): mixed
    {
        return $this->notificationRepository->all(['receiver_id' => $userId]);
    }

    /**
     * @param int $id
     * @param int $userId
     * @return Notification
     */
    public function markAsRead(int $id, int $userId): Notification
    {
        return $this->notificationRepository->markAsReadForUser($id, $userId);
    }

    /**
     * @param string $action
     * @param Account $account
     * @param User $sender
     * @return void
     */
    public function sendAccountNotification(string $action, Account $account, User $sender): void
    {
        $bankName = $account->bank?->bank_name ?? 'Bank';
        $adminId = $this->userRepository->getAdmin()?->id;
        $messages = $this->getNotificationMessages($action, $account, $sender, $bankName);

        if ($action === 'duplicate_attempt') {

            $recipients = array_filter([
                $account->assigned_by => $messages['internal_user'],
                $adminId => $messages['internal_user'],
            ]);

            $enumAction = 'duplicate_attempt';
        } else {

            $recipients = array_filter([
                $account->created_by => $messages['external_user'],
                $account->assigned_by => $messages['internal_user'],
                $adminId => $messages['internal_user'],
            ]);

            $enumAction = 'accounts';
        }

        foreach ($recipients as $receiverId => $message) {
            $this->notificationRepository->create([
                'sender_id' => $sender->id,
                'receiver_id' => $receiverId,
                'object_id' => $account->id,
                'action' => $enumAction,
                'message' => $message,
                'is_opened' => 0,
            ]);
        }
    }
}
