<?php

namespace App\Services;

use Illuminate\Database\UniqueConstraintViolationException;
use App\Repositories\AccountRepository;
use Illuminate\Support\Facades\DB;
use App\Models\Account;

readonly class AccountService
{
    public function __construct(
        private AccountRepository $accountRepository,
        private NotificationService $notificationService
    )
    {
    }

    /**
     * @param int $id
     * @return mixed
     */
    public function getAccountById(int $id): mixed
    {
        return $this->accountRepository->findById($id);
    }

    /**
     * @return mixed
     */
    public function getAllAccounts(): mixed
    {
        $role = $this->accountRepository->getRole();
        $get_user_id = $this->accountRepository->getUserId();

        return match ($role) {
            'user' => $this->accountRepository->all(['created_by' => $get_user_id]),
            'internal' => $this->accountRepository->all(['assigned_by' => $get_user_id]),
            default => $this->accountRepository->all(),
        };
    }

    /**
     * @param string|null $term
     * @return array
     */
    public function autocomplete(?string $term): array
    {
        return $this->accountRepository->getAutocompleteData($term);
    }

    /**
     * @param int $id
     * @param array $data
     * @return array
     */
    public function update(int $id, array $data): array
    {
        $this->checkDuplicateAccount($data);

        try {
            $account = DB::transaction(function () use ($id, $data) {
                return $this->accountRepository->update($id, $data);
            });
        } catch (UniqueConstraintViolationException) {
            return [
                'account' => $this->accountRepository->findByEntityName($data['entity_name']),
                'duplicate' => true,
            ];
        }

        if ($account) {
            $this->notify('updated', $account);
        }

        return [
            'account' => $account,
            'duplicate' => false,
        ];
    }

    /**
     * @param array $data
     * @return array|void
     */
    public function checkDuplicateAccount(array $data)
    {
        if (isset($data['entity_name'])) {
            $existing = $this->accountRepository->findByEntityName($data['entity_name']);

            if ($existing instanceof Account) {
                $this->notify('duplicate_attempt', $existing);

                return [
                    'account' => $existing,
                    'duplicate' => true,
                ];
            }
        }
    }

    /**
     * @return array{account: Account, duplicate: bool}
     */
    public function createAccount(array $data): array
    {
        $this->checkDuplicateAccount($data);

        try {
            $account = DB::transaction(function () use ($data) {
                return $this->accountRepository->create($data);
            });
        } catch (UniqueConstraintViolationException) {
            return [
                'account' => $this->accountRepository->findByEntityName($data['entity_name']),
                'duplicate' => true,
            ];
        }

        if ($account) {
            $this->notify('added', $account);
        }

        return [
            'account' => $account,
            'duplicate' => false,
        ];
    }

    /**
     * @param int $id
     * @return mixed
     */
    public function deleteAccount(int $id): mixed
    {
        $account = $this->getAccountById($id);
        $deleted = $this->accountRepository->delete($id);

        if ($deleted) {
            $this->notify('deleted', $account);
        }

        return $deleted;
    }

    /**
     * @param string $action
     * @param Account $account
     * @return void
     */
    private function notify(string $action, Account $account): void
    {
        $this->notificationService->sendAccountNotification($action, $account, auth()->user());
    }
}
