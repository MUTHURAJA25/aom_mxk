<?php

namespace App\Repositories;

use App\Models\User;
use App\Repositories\Contracts\UserRepositoryInterface;
use App\Models\Role;
#use Illuminate\Database\Eloquent\Collection;

class UserRepository extends BaseRepository implements UserRepositoryInterface
{
    protected string $orderBy = 'id';
    protected string $sortBy = 'desc';

    public function __construct(User $model)
    {
        parent::__construct($model);
    }

    public function findByEmail(string $email): ?User
    {
        return User::whereBlind('email', 'email_index', $email)->first();
    }

    public function getAdmin(): ?User
    {
        $getAdmin = Role::where('slug', 'admin')->first();

        if (!$getAdmin) {
            return null;
        }

        return User::where('role_id', $getAdmin->id)->first();
    }

    public function findOrFail(int $id): User
    {
        return User::findOrFail($id);
    }

    public function create(array $data): User
    {
        return User::create($data);
    }

    public function update(int $id, array $data): User
    {
        $user = $this->findOrFail($id);
        $user->update($data);

        return $user->fresh();
    }

    public function getAllUsers(): mixed
    {
        $role = Role::where('slug', 'admin')->first();

        if (!$role) {
            return collect();
        }

        return User::where('role_id', '!=', $role->id)->orderBy($this->orderBy, $this->sortBy)->get();
    }
}
