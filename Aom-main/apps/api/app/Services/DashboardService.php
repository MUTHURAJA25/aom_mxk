<?php

namespace App\Services;

use App\Models\User;
use App\Repositories\DashboardRepository;

readonly class DashboardService
{
    public function __construct(
        private DashboardRepository $dashboardRepository
    ) {}

    /**
     * @param User $user
     * @return array
     */
    public function getDashboardData(User $user): array
    {
        return [
            ...$this->dashboardRepository->getCounts($user),
            'bank_coverage' => $this->dashboardRepository->getBankCoverage($user),
        ];
    }
}
