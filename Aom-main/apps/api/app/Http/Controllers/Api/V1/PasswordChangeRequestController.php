<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\PasswordChangeRequest;
use App\Http\Resources\PasswordChangeRequestResource;
use App\Services\PasswordChangeRequestService;
use Illuminate\Http\JsonResponse;

class PasswordChangeRequestController extends Controller
{
    public function __construct(private readonly PasswordChangeRequestService $passwordChangeRequestService) {}

    /**
     * @return JsonResponse
     */
    public function showAllRequests(): JsonResponse
    {
        $requests = $this->passwordChangeRequestService->getAllRequests();
        $count = $requests->count();

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => $count > 0 ? 'Password change requests retrieved successfully' : 'No Records Found',
            'count' => $count,
            'data' => PasswordChangeRequestResource::collection($requests),
        ], 200);
    }

    /**
     * @param PasswordChangeRequest $request
     * @return JsonResponse
     */
    public function store(PasswordChangeRequest $request): JsonResponse
    {
        $this->passwordChangeRequestService->createRequest($request->validated());

        return response()->json([
            'status' => true,
            'statusCode' => 201,
            'message' => 'Password change request submitted successfully',
        ], 201);
    }

    /**
     * @param PasswordChangeRequest $request
     * @return JsonResponse
     */
    public function reset(PasswordChangeRequest $request): JsonResponse
    {
        $this->passwordChangeRequestService->resetPassword($request->validated());

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => 'Password updated successfully',
        ], 200);
    }
}
