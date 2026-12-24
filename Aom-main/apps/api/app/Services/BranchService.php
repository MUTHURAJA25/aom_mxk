<?php

namespace App\Services;

use App\Repositories\BranchRepository;

class BranchService
{
    public function __construct(private readonly BranchRepository $branchRepository) {}

    public function getAllBranches()
    {
        return $this->branchRepository->all();
    }

    public function getBranchById(int $id)
    {
        return $this->branchRepository->findById($id);
    }

    public function createBranch(array $data)
    {
        return $this->branchRepository->create($data);
    }

    public function updateBranch(int $id, array $data)
    {
        return $this->branchRepository->update($id, $data);
    }

    public function deleteBranch(int $id)
    {
        return $this->branchRepository->delete($id);
    }
}

