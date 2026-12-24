<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\NotificationRequest;
use App\Http\Resources\NotificationResource;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;

class NotificationController extends Controller
{
    public function __construct(private readonly NotificationService $notificationService) {}

    /**
     * @return JsonResponse
     */
    public function index(): JsonResponse
    {
        $notifications = $this->notificationService->getUserNotifications(auth()->id());
        $count = $notifications->count();

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => $count > 0 ? 'Notifications retrieved successfully' : 'No Records Found',
            'count' => $count,
            'data' => NotificationResource::collection($notifications),
        ], 200);
    }

    /**
     * @param NotificationRequest $request
     * @param int $id
     * @return JsonResponse
     */
    public function markAsRead(NotificationRequest $request, int $id): JsonResponse
    {
        $this->notificationService->markAsRead($id, auth()->id());

        return response()->json([
            'status' => true,
            'statusCode' => 200,
            'message' => 'Notification marked as read successfully',
        ], 200);
    }
}

