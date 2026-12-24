<?php

namespace App\Repositories;

use Carbon\Carbon;
#use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Laravel\Sanctum\PersonalAccessToken;
use Illuminate\Support\Facades\Schema;

abstract class BaseRepository
{
    protected string $orderBy = 'id';
    protected string $sortBy = 'asc';
    protected string $createdAt = 'created_at';

    public function __construct(protected readonly Model $model)
    {
    }

    /**
     * @return PersonalAccessToken|null
     */
    private function getToken(): ?PersonalAccessToken
    {
        $getBearerToken = request()->bearerToken();
        return PersonalAccessToken::findToken($getBearerToken);
    }

    /**
     * @return string|null
     */
    public function getRole(): string|null
    {
        $token = $this->getToken();

        if ($token && $token->tokenable) {
            $user = $token->tokenable;
            return $user->role?->slug;
        }

        return null;
    }

    /**
     * @return mixed|null
     */
    public function getUserId(): mixed
    {
        $token = $this->getToken();
        return $token?->tokenable_id;
    }

    /**
     * @param array $conditions
     * @param bool $singleRecord
     * @param array $fields
     * @param array $relations
     * @return Collection|Model|null
     */
    public function all(
        array $conditions = [],
        bool  $singleRecord = false,
        array $fields = ['*'],
        array $relations = []
    ): Collection|Model|null
    {
        $filters = array_merge(
            request()->attributes->get('filters', request()->query()),
            $conditions
        );

        $search = $filters['search'] ?? null;
        $dateFrom = $filters['date_from'] ?? null;
        $dateTo = $filters['date_to'] ?? null;
        unset($filters['search'], $filters['date_from'], $filters['date_to']);

        $table = $this->model->getTable();
        $columns = Schema::getColumnListing($table);

        // Only encrypted models define blindIndexes()
        $blindIndexes = method_exists($this->model, 'blindIndexes')
            ? $this->model->blindIndexes()
            : [];

        $query = $this->model
            ->select($fields)
            ->with($relations);

        if (!empty($search) && method_exists($this->model, 'scopeSearch')) {
            $query->search($search);
        }

        if ($dateFrom && $dateTo) {
            $query->whereBetween("{$table}.{$this->createdAt}", [
                Carbon::parse($dateFrom)->startOfDay(),
                Carbon::parse($dateTo)->endOfDay(),
            ]);
        }

        foreach ($filters as $column => $value) {

            // Encrypted column: search through its blind index
            if (isset($blindIndexes[$column])) {
                if (is_string($value) && $value !== '') {
                    $query->whereBlind($column, $blindIndexes[$column], $value);
                }

                continue;
            }

            if (in_array($column, $columns, true)) {
                $query->whereIn($table . '.' . $column, $this->toArray($value));
            }
        }

        $query->orderBy($this->orderBy, $this->sortBy);

        if ($singleRecord) {
            return $query->first();
        }

        return $query->get();
    }

    /**
     * @param mixed $value
     * @return array
     */
    private function toArray(mixed $value): array
    {
        if (is_string($value)) {
            $value = json_decode($value, true) ?? $value;
        }

        return (array) $value;
    }

    /**
     * @param int $id
     * @return Model
     */
    public function findById(int $id): Model
    {
        $record = $this->model->find($id);

        if (!$record) {
            abort(404, 'No Records Found');
        }

        return $record;
    }

    /**
     * @param array $data
     * @return Model
     */
    public function create(array $data): Model
    {
        return $this->model->create($data);
    }

    /**
     * @param int $id
     * @param array $data
     * @return Model
     */
    public function update(int $id, array $data): Model
    {
        $record = $this->findById($id);
        $record->update($data);

        return $record->fresh();
    }

    /**
     * @param int $id
     * @return bool|null
     */
    public function delete(int $id): ?bool
    {
        return $this->findById($id)->delete();
    }
}
