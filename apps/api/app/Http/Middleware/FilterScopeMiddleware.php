<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Symfony\Component\HttpFoundation\Response;

class FilterScopeMiddleware
{
    /**
     * @param Request $request
     * @param Closure $next
     * @return Response
     */
    public function handle(Request $request, Closure $next): Response
    {
        $rawFilters = $request->query();

        $filters = [];
        foreach ($rawFilters as $key => $value) {
            if ($value === null || $value === '') {
                continue;
            }

            if ($key === 'is_active') {
                if (in_array(strtolower((string) $value), ['1', 'true'], true)) {
                    $value = true;
                } elseif (in_array(strtolower((string) $value), ['0', 'false'], true)) {
                    $value = false;
                } else {
                    continue;
                }
            }

            $filters[$key] = $value;
        }

        if (isset($filters['date_from']) || isset($filters['date_to'])) {
            $filters['date_from'] = $filters['date_from'] ?? $filters['date_to'];
            $filters['date_to'] = $filters['date_to'] ?? $filters['date_from'];

            Validator::make(
                [
                    'date_from' => $filters['date_from'],
                    'date_to' => $filters['date_to'],
                ],
                [
                    'date_from' => ['required', 'date_format:Y-m-d'],
                    'date_to' => ['required', 'date_format:Y-m-d', 'after_or_equal:date_from'],
                ]
            )->validate();
        }

        $request->attributes->set('filters', $filters);

        return $next($request);
    }
}

