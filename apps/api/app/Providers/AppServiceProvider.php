<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Laravel\Sanctum\Sanctum;
use Laravel\Mcp\Exceptions\SessionExpiredException;
use App\Helper;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Sanctum::authenticateAccessTokensUsing(function ($accessToken, $isValid) {
            $expired_at = '';
            $created_at = $accessToken->created_at;

            if ($created_at) {
                $expired_at = Helper::displayDateFormat($created_at->addHours(24));
            }

            if (!$isValid || ($created_at->lt(now()->subHours(24)))) {
                throw new SessionExpiredException("Your session has been expired on {$expired_at}");
            }

            return true;
        });
    }
}
