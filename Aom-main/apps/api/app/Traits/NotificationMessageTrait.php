<?php

namespace App\Traits;

use App\Models\Account;
use App\Models\User;

trait NotificationMessageTrait
{
    /**
     * @param string $action
     * @param Account $account
     * @param User $sender
     * @param string $bankName
     * @return array{user: string, staff: string}
     */
    protected function getNotificationMessages(string $action, Account $account, User $sender, string $bankName): array
    {
        $externalUserMessages = match ($action) {
            'added' => "Added {$account->entity_name} for {$bankName}",
            'updated' => "Updated {$account->entity_name} for {$bankName} Request",
            'deleted' => "Request of {$account->entity_name} for {$bankName} Deleted",
            default => ucfirst($action) . " {$account->entity_name} for {$bankName}",
        };

        $internalUserMessages = match ($action) {
            'duplicate_attempt' => "{$sender->name} attempted a duplicate request for {$account->entity_name} with {$bankName}",
            'deleted' => "{$sender->name} deleted {$account->entity_name} Request for {$bankName}",
            default => "{$sender->name} " . strtolower($action) . " {$account->entity_name} for {$bankName}",
        };

        return [
            'external_user' => $externalUserMessages,
            'internal_user' => $internalUserMessages,
        ];
    }
}
