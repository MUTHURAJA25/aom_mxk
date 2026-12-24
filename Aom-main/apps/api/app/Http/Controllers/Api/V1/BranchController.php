<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\BranchRequest;
use App\Http\Resources\BranchResource;
use App\Services\BranchService;

class BranchController extends Controller
{
    public function __construct(private readonly BranchService $branchService) {}

    public function showAllBranch()
    {
        $branches = $this->branchService->getAllBranches();
        $count = $branches->count();

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => $count > 0 ? 'Branches retrieved successfully' : 'No Records Found',
            'count' => $count,
            'data' => BranchResource::collection($branches),
        ], 200);
    }

    public function getBranchList(int $id)
    {
        $branch = $this->branchService->getBranchById($id);

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => 'Branch details retrieved successfully',
            'count' => $branch ? 1 : 0,
            'data' => new BranchResource($branch),
        ], 200);
    }

    public function store(BranchRequest $request)
    {
        $this->branchService->createBranch($request->validated());

        return response()->json([
            'status' => true,
            'statusCode' => 201,
            'message' => 'Branch created successfully',
        ], 201);
    }

    public function update(BranchRequest $request, int $id)
    {
        $this->branchService->updateBranch($id, $request->validated());

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => 'Branch updated successfully',
        ], 200);
    }

    public function delete(BranchRequest $request, int $id)
    {
        $this->branchService->deleteBranch($id);

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => 'Branch deleted successfully',
        ], 200);
    }
}

