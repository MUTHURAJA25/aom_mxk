<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\BankRequest;
use App\Http\Resources\BankResource;
use App\Services\BankService;

class BankController extends Controller
{
    public function __construct(private readonly BankService $bankService) {}

    public function showAllBank()
    {
        $banks = $this->bankService->getAllBanks();
        $count = $banks->count();

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => $count > 0 ? 'Banks retrieved successfully' : 'No Records Found',
            'count' => $count,
            'data' => BankResource::collection($banks),
        ], 200);
    }

    public function getBankList(int $id)
    {
        $bank = $this->bankService->getBankById($id);

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => 'Bank details retrieved successfully',
            'count' => $bank ? 1 : 0,
            'data' => new BankResource($bank),
        ], 200);
    }

    public function store(BankRequest $request)
    {
        $this->bankService->createBank($request->validated());

        return response()->json([
            'status' => true,
            'statusCode' => 201,
            'message' => 'Bank created successfully',
        ], 201);
    }

    public function update(BankRequest $request, int $id)
    {
        $this->bankService->updateBank($id, $request->validated());

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => 'Bank updated successfully',
        ], 200);
    }

    public function delete(BankRequest $request, int $id)
    {
        $this->bankService->deleteBank($id);

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => 'Bank deleted successfully',
        ], 200);
    }
}

