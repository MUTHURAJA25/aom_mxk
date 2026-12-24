<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\DashboardService;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __construct(
        private readonly DashboardService $dashboardService
    ) {}

    /**
     * @return JsonResponse
     */
    public function index(): JsonResponse
    {
        $data = $this->dashboardService->getDashboardData(auth()->user());

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => 'Dashboard data retrieved successfully',
            'data' => $data,
        ], 200);
    }
}
