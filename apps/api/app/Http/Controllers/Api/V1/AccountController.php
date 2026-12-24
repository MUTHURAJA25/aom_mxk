<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Requests\Api\V1\AccountRequest;
use App\Http\Resources\AccountResource;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use App\Services\AccountService;

class AccountController extends Controller
{
    public function __construct(
        private readonly AccountService $accountService,
    )
    {
    }

    /**
     * @param int $id
     * @return JsonResponse
     */
    public function getAccount(int $id): JsonResponse
    {
        $account = $this->accountService->getAccountById($id);

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => 'Request retrieved successfully',
            'data' => new AccountResource($account),
        ], 200);
    }

    /**
     * @return JsonResponse
     */
    public function showAllAccounts(): JsonResponse
    {
        $accounts = $this->accountService->getAllAccounts();
        $count = $accounts->count();

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => $count > 0 ? 'Requests retrieved successfully' : 'No Records Found',
            'count' => $count,
            'data' => AccountResource::collection($accounts),
        ], 200);
    }

    /**
     * @return JsonResponse
     */
    public function autocomplete(): JsonResponse
    {
        $suggestions = $this->accountService->autocomplete(request()->query('search'));

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => 'Suggestions retrieved successfully',
            'data' => $suggestions,
        ], 200);
    }

    /**
     * @param AccountRequest $request
     * @return JsonResponse
     */
    public function store(AccountRequest $request)
    {
        $result = $this->accountService->createAccount($request->validated());
        $accountData = (new AccountResource($result['account']))->resolve($request);

        if ($result['duplicate']) {
            return response()->json([
                'status' => false,
                'status_code' => 409,
                'message' => 'Duplicate entry tried',
                'data' => $accountData,
            ], 409);
        }

        return response()->json([
            'status' => true,
            'status_code' => 201,
            'data' => $accountData,
        ], 201);
    }

    /**
     * @param AccountRequest $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(AccountRequest $request, int $id): JsonResponse
    {
        $result = $this->accountService->update($id, $request->validated());
        $accountData = (new AccountResource($result['account']))->resolve($request);

        if ($result['duplicate']) {
            return response()->json([
                'status' => false,
                'status_code' => 409,
                'message' => 'Duplicate entry tried',
                'data' => $accountData,
            ], 409);
        }

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => 'Request updated successfully',
        ], 200);
    }

    /**
     * @param AccountRequest $request
     * @param int $id
     * @return JsonResponse
     */
    public function delete(AccountRequest $request, int $id): JsonResponse
    {
        $this->accountService->deleteAccount($id);

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => 'Request deleted successfully',
        ], 200);
    }

    /**
     * @return JsonResponse
     */
    public function getUser(): JsonResponse
    {
        return response()->json([
            'status' => true,
            'status_code' => 200,
            'data' => new AccountResource(auth()->user()),
        ]);
    }
}
