<?php

namespace App\Repositories\Contracts;

use App\Models\Account;

interface AccountRepositoryInterface
{
    public function create(array $data): Account;

    public function findByEntityName(string $entityName): ?Account;

    public function update(int $id, array $data): Account;
}
