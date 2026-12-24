<?php

namespace App\Repositories;

use App\Repositories\Contracts\AccountRepositoryInterface;
use App\Models\Account;
use App\Models\Bank;
use App\Models\User;

class AccountRepository extends BaseRepository implements AccountRepositoryInterface
{
    protected string $orderBy = 'entity_name';

    public function __construct(Account $model)
    {
        parent::__construct($model);
    }

    public function findOrFail(int $id): Account
    {
        return Account::findOrFail($id);
    }

    public function create(array $data): Account
    {
        return Account::create($data);
    }

    public function findByEntityName(string $entityName): ?Account
    {
        return Account::withTrashed()->where('entity_name', $entityName)->first();
    }

    public function update(int $id, array $data): Account
    {
        $Account = $this->findOrFail($id);
        $Account->update($data);

        return $Account->fresh();
    }

    public function getAll(): \Illuminate\Database\Eloquent\Collection
    {
        return Account::all();
    }

    public function getAutocompleteData(?string $term): array
    {
        if (blank($term)) {
            return [];
        }

        $search = trim($term) . '%';

        $banks = Bank::where('bank_name', 'LIKE', $search)->pluck('bank_name');
        $entity_names = Account::where('entity_name', 'LIKE', $search)->pluck('entity_name');
        $users = User::where('name', 'LIKE', $search)->pluck('name');

        return $banks
            ->merge($entity_names)
            ->merge($users)
            ->unique()
            ->take(10)
            ->values()
            ->toArray();
    }
}
