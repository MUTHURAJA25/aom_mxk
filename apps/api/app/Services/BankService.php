<?php

namespace App\Services;

use App\Repositories\BankRepository;

class BankService
{
    public function __construct(private readonly BankRepository $bankRepository ) {}

    public function getAllBanks()
    {
        return $this->bankRepository->all();
    }

    public function getBankById(int $id)
    {
        return $this->bankRepository->findById($id);
    }

    public function createBank(array $data)
    {
        return $this->bankRepository->create($data);
    }

    public function updateBank(int $id, array $data)
    {
        return $this->bankRepository->update($id, $data);
    }

    public function deleteBank(int $id)
    {
        return $this->bankRepository->delete($id);
    }
}

