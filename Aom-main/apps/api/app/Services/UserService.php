<?php

namespace App\Services;

use App\Repositories\UserRepository;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use App\Models\Role;

readonly class UserService
{
    public function __construct(
        private UserRepository $userRepository,
    )
    {
    }

    /**
     * @param array $data
     * @return User
     */
    public function createUser(array $data): User
    {
        return DB::transaction(function () use ($data) {
            $data['password'] = Hash::make($data['password']);
            $data['role_id'] = $data['role_id'] ?? Role::where('slug', 'user')->value('id');

            return $this->userRepository->create($data);
        });
    }

    /**
     * @return mixed
     */
    public function getAssignedByUsers(): mixed
    {
        $internalRoleId = Role::where('slug', 'internal')->value('id');

        return $this->userRepository->all(['role_id' => $internalRoleId]);
    }

    /**
     * @return mixed
     */
    public function getAllUsers(): mixed
    {
        return $this->userRepository->getAllUsers();
    }
}
