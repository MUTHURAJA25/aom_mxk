<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;

trait AllSearch
{
    /**
     * @param Builder $query
     * @param string|null $term
     * @return Builder
     */
    public function scopeSearch(Builder $query, ?string $term): Builder
    {
        if (blank($term)) {
            return $query;
        }

        $search = trim($term) . '%';

        return $query->where(function (Builder $query) use ($search) {
            foreach ($this->searchableColumns ?? [] as $column) {
                if (str_contains($column, '.')) {
                    [$relation, $field] = explode('.', $column, 2);

                    $query->orWhereHas($relation, function (Builder $relationQuery) use ($field, $search) {
                        $relationQuery->where($field, 'LIKE', $search);
                    });

                    continue;
                }

                $query->orWhere($column, 'LIKE', $search);
            }
        });
    }
}
