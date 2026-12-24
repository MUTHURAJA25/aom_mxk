<?php

namespace App\Repositories;

use App\Models\Bank;

class BankRepository extends BaseRepository
{
    protected string $orderBy = 'bank_name';

    public function __construct(Bank $model)
    {
        parent::__construct($model);
    }
}
