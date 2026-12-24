<?php

namespace App\Repositories;

use App\Models\Account;
use App\Models\Bank;
use App\Models\Branch;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\Builder;

class DashboardRepository
{
    /**
     * @param User $user
     * @return Builder
     * @throws AuthorizationException
     */

    private function accountQuery(User $user): Builder
    {
        $role = $user->role?->slug;

        return match ($role) {
            'admin' => Account::query(),
            'internal' => Account::where('assigned_by', $user->id),
            'user' => Account::where('created_by', $user->id),
            default => throw new AuthorizationException(),
        };
    }

    /**
     * @param User $user
     * @return array
     */
    public function getCounts(User $user): array
    {
        $query = $this->accountQuery($user);

        return [
            'all_requests' => $query->count(),
            'added_this_week' => $query
                ->whereBetween('created_at', [
                    now()->startOfWeek(),
                    now()->endOfWeek(),
                ])->count(),
            'banks_covered' => Bank::count(),
            'branches_covered' => Branch::count(),
        ];
    }

    /**
     * @param User $user
     * @return array
     */
    public function getBankCoverage(User $user): array
    {
        $entityTypes = config('constants.entity_types');

        $rows = $this->accountQuery($user)
            ->join('banks', 'accounts.bank_id', '=', 'banks.id')
            ->join('users', 'accounts.created_by', '=', 'users.id')
            ->selectRaw('accounts.bank_id, banks.bank_name, accounts.created_by, users.name as stakeholder_name, accounts.entity_type, COUNT(*) as total')
            ->groupBy('accounts.bank_id', 'banks.bank_name', 'accounts.created_by', 'users.name', 'accounts.entity_type')
            ->get();

        $isUser = $user->role?->slug === 'user';
        $bankCoverage = [];

        foreach ($rows->groupBy(fn($row) => $row->bank_id . '_' . $row->created_by) as $items) {
            $first = $items->first();
            $coverage = [
                'bank_name' => $first->bank_name,
            ];

            if (!$isUser) {
                $coverage['stakeholder_name'] = $first->stakeholder_name;
            }

            $total = 0;
            foreach ($entityTypes as $type) {
                $count = (int) ($items->firstWhere('entity_type', $type)?->total ?? 0);
                $coverage[$type] = $count;
                $total += $count;
            }

            $coverage['total'] = $total;
            $bankCoverage[] = $coverage;
        }

         return $bankCoverage;
    }
}
