<?php

namespace App\Repositories;

use App\Models\Branch;

class BranchRepository extends BaseRepository
{
    protected string $orderBy = 'branch_name';

    public function __construct(Branch $model)
    {
        parent::__construct($model);
    }
}
