<?php

namespace App\Services;

use App\Repositories\NotificationRepository;
use App\Repositories\PasswordChangeRequestRepository;
use App\Repositories\UserRepository;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use App\Helper;

class PasswordChangeRequestService
{
    public function __construct(
        private readonly PasswordChangeRequestRepository $passwordChangeRequestRepository,
        private readonly UserRepository $userRepository,
        private readonly NotificationRepository $notificationRepository
    ) {}

    /**
     * @param array $data
     * @return mixed
     */
    public function createRequest(array $data): mixed
    {
        $latestRequest = $this->passwordChangeRequestRepository->getLatestByEmail($data['email_id']);

        if ($latestRequest && is_null($latestRequest->approved_at)) {
            throw ValidationException::withMessages([
                'email_id' => ['Request already exists'],
            ]);
        }

        $user = $this->userRepository->findByEmail($data['email_id']);

        if (!$user) {
            throw ValidationException::withMessages([
                'email_id' => ['invalid email id'],
            ]);
        }

        $requestRecord = $this->passwordChangeRequestRepository->create([
            'user_id' => $user->id,
            'email_id' => $user->email,
            'ip_address' => request()->ip(),
            'status' => 'waiting_for_update',
        ]);

        $admin = $this->userRepository->getAdmin();

        $this->notificationRepository->create([
            'sender_id' => $user->id,
            'receiver_id' => $admin->id,
            'object_id' => $requestRecord->id,
            'action' => 'password_request',
            'message' => "{$user->name} sent a password change request on ".Helper::displayDateFormat(now()),
            'is_opened' => 0,
        ]);

        return $requestRecord;
    }

    /**
     * @return mixed
     */
    public function getAllRequests(): mixed
    {
        return $this->passwordChangeRequestRepository->all();
    }

    /**
     * @param array $data
     * @return bool
     */
    public function resetPassword(array $data): bool
    {
        $user = $this->userRepository->findByEmail($data['email']);

        if (!$user) {
            throw ValidationException::withMessages([
                'email' => ['invalid email id'],
            ]);
        }

        $latestRequest = $this->passwordChangeRequestRepository->getLatestByEmail($user->email);

        if (!$latestRequest || !is_null($latestRequest->approved_at)) {
            throw ValidationException::withMessages([
                'email' => ['There is no pending password change request for this email'],
            ]);
        }

        $this->userRepository->update($user->id, [
            'password' => Hash::make($data['password']),
        ]);

        $this->passwordChangeRequestRepository->update($latestRequest->id, [
            'approved_at' => now(),
            'status' => 'updated',
        ]);

        $admin = $this->userRepository->getAdmin();

        $this->notificationRepository->create([
            'sender_id' => $admin?->id ?? $user->id,
            'receiver_id' => $user->id,
            'object_id' => $latestRequest->id,
            'action' => 'password_request',
            'message' => 'Your password has been updated on '.Helper::displayDateFormat(now()),
            'is_opened' => false,
        ]);

        return true;
    }
}

