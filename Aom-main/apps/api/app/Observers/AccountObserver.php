<?php

namespace App\Observers;

use App\Models\Account;
use App\Repositories\AccountRepository;

class AccountObserver
{
    /**
     * Handle the Account "created" event.
     */
    public function created(Account $account)
    {
        $repository = app()->makeWith(AccountRepository::class, ['model' => $account]);
        $account->created_by = $repository->getUserId();

        $account->saveQuietly();
    }

    /**
     * Handle the Account "updated" event.
     */
    public function updated(Account $account): void
    {

    }

    /**
     * Handle the Account "deleted" event.
     */
    public function deleted(Account $account): void
    {
        //
    }

    /**
     * Handle the Account "restored" event.
     */
    public function restored(Account $account): void
    {
        //
    }

    /**
     * Handle the Account "force deleted" event.
     */
    public function forceDeleted(Account $account): void
    {
        //
    }
}
