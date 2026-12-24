<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Requests\Api\V1\StoreUserRequest;
use App\Http\Resources\UserResource;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use App\Services\UserService;

class UserController extends Controller
{
    public function __construct(
        private readonly UserService $userService,
    ) {}

    /**
     * @param StoreUserRequest $request
     * @return JsonResponse
     */
    public function store(StoreUserRequest $request)
    {
        $user = $this->userService->createUser($request->validated());

        return response()->json([
            'status' => true,
            'status_code' => 201,
            'data'   => new UserResource($user),
        ], 201);
    }

    /**
     * @return JsonResponse
     */
    public function getUser()
    {
        return response()->json([
            'status' => true,
            'status_code' => 200,
            'data' => new UserResource(auth()->user()),
        ]);
    }

    /**
     * @return JsonResponse
     */
    public function getAssignedBy(): JsonResponse
    {
        $accounts = $this->userService->getAssignedByUsers();
        $count = $accounts->count();

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => $count > 0 ? 'Users retrieved successfully' : 'No Records Found',
            'count' => $count,
            'data' => UserResource::collection($accounts),
        ], 200);
    }

    /**
     * @return JsonResponse
     */
    public function getAllUsers(): JsonResponse
    {
        $users = $this->userService->getAllUsers();
        $count = $users->count();

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => $count > 0 ? 'Users retrieved successfully' : 'No Records Found',
            'count' => $count,
            'data' => UserResource::collection($users),
        ], 200);
    }
}
