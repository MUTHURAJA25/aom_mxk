<?php

namespace App\Repositories\Contracts;

use App\Models\User;

interface UserRepositoryInterface
{
    public function findByEmail(string $email): ?User;

    public function getAdmin(): ?User;

    public function findOrFail(int $id): User;

    public function create(array $data): User;

    public function update(int $id, array $data): User;
}
