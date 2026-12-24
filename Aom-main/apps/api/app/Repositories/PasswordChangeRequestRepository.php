<?php

namespace App\Repositories;

use App\Models\PasswordChangeRequest;

class PasswordChangeRequestRepository extends BaseRepository
{
    protected string $orderBy = 'id';
    protected string $sortBy = 'desc';

    public function __construct(PasswordChangeRequest $model)
    {
        parent::__construct($model);
    }

    /**
     * @param string $email
     * @return PasswordChangeRequest|null
     */
    public function getLatestByEmail(string $email): ?PasswordChangeRequest
    {
        return $this->model
            ->where('email_id', $email)
            ->latest('id')
            ->first();
    }
}

