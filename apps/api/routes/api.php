<?php

use App\Http\Controllers\Api\V1\AccountController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\HealthController;
use App\Http\Controllers\Api\V1\ItemController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\UserController;
use App\Http\Controllers\Api\V1\BankController;
use App\Http\Controllers\Api\V1\BranchController;
use App\Http\Controllers\Api\V1\PasswordChangeRequestController;
use App\Http\Controllers\Api\V1\NotificationController;
use Illuminate\Support\Facades\Route;


/*
|--------------------------------------------------------------------------
| API Routes - Version 1
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {
    Route::get('/health', [HealthController::class, 'check']);
    Route::apiResource('items', ItemController::class);

    Route::prefix('auth')->group(function () {
        Route::post('/login', [AuthController::class, 'login']);

        Route::middleware('auth:sanctum')->group(function () {
            Route::post('/logout', [AuthController::class, 'logout']);
            Route::post('/users/signup', [UserController::class, 'store'])
                ->middleware('permission:users.create');
        });
    });

    // Public Forgot Password submission
    Route::post('password-change-requests', [PasswordChangeRequestController::class, 'store']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])
            ->middleware('permission:dashboard.view');

        Route::prefix('user')->group(function () {
            Route::get('/', [UserController::class, 'getAllUsers'])
                ->middleware('permission:users.view');
            Route::get('/my_details', [UserController::class, 'getUser']);
            Route::get('/get_assigned_by', [UserController::class, 'getAssignedBy'])
                ->middleware('permission:users.view');
        });

        Route::prefix('accounts')->group(function () {
            Route::get('/', [AccountController::class, 'showAllAccounts'])
                ->middleware('permission:accounts.view_all ');
            Route::get('/autocomplete', [AccountController::class, 'autocomplete'])
                ->middleware('permission:accounts.view');
            Route::get('/{id}', [AccountController::class, 'getAccount'])
                ->middleware('permission:accounts.view');
            Route::post('/', [AccountController::class, 'store'])
                ->middleware('permission:accounts.create');
            Route::put('/{id}', [AccountController::class, 'update'])
                ->middleware('permission:accounts.update');
            Route::delete('/{id}', [AccountController::class, 'delete'])
                ->middleware('permission:accounts.delete');
        });

        Route::prefix('banks')->group(function () {
            Route::get('/', [BankController::class, 'showAllBank'])
                ->middleware('permission:banks.showAllBank');
            Route::get('/{id}', [BankController::class, 'getBankList'])
                ->middleware('permission:banks.getBankList');
            Route::post('/', [BankController::class, 'store'])
                ->middleware('permission:banks.create');
            Route::put('/{id}', [BankController::class, 'update'])
                ->middleware('permission:banks.update');
            Route::delete('/{id}', [BankController::class, 'delete'])
                ->middleware('permission:banks.delete');
        });

        Route::prefix('branches')->group(function () {
            Route::get('/', [BranchController::class, 'showAllBranch'])
                ->middleware('permission:branches.showAllBranch');
            Route::get('/{id}', [BranchController::class, 'getBranchList'])
                ->middleware('permission:branches.getBranchList');
            Route::post('/', [BranchController::class, 'store'])
                ->middleware('permission:branches.create');
            Route::put('/{id}', [BranchController::class, 'update'])
                ->middleware('permission:branches.update');
            Route::delete('/{id}', [BranchController::class, 'delete'])
                ->middleware('permission:branches.delete');
        });

        Route::prefix('password-change-requests')->group(function () {
            Route::get('/', [PasswordChangeRequestController::class, 'showAllRequests'])
                ->middleware('permission:password_requests.view');
            Route::put('/reset', [PasswordChangeRequestController::class, 'reset'])
                ->middleware('permission:password_requests.reset');
        });

        Route::prefix('notifications')->group(function () {
            Route::get('/', [NotificationController::class, 'index'])
                ->middleware('permission:notifications.view');
            Route::get('/read/{id}', [NotificationController::class, 'markAsRead'])
                ->middleware('permission:notifications.read');
        });
    });
});
