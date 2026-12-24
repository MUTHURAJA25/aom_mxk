<?php

namespace App\Exceptions;

use Illuminate\Database\Eloquent\ModelNotFoundException;
use Laravel\Mcp\Exceptions\SessionExpiredException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Illuminate\Validation\ValidationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Throwable;

class ApiExceptionHandler
{
    public static function render(Throwable $e, Request $request): ?JsonResponse
    {
        if (!$request->is('api/*')) {
            return null;
        }

        $statusCode = 500;
        $message = $e->getMessage() ?: 'Server Error';

        if ($e instanceof SessionExpiredException) {
            $statusCode = 401;
        } elseif ($e instanceof ValidationException) {
            $statusCode = 422;
        } elseif ($e instanceof NotFoundHttpException && $e->getPrevious() instanceof ModelNotFoundException) {
            $statusCode = 404;
            $message = 'No Records Found';
        } elseif (method_exists($e, 'getStatusCode')) {
            $statusCode = $e->getStatusCode();
        }

        return response()->json([
            'status' => false,
            'statusCode' => $statusCode,
            'message' => $message,
            'errors' => config('app.debug') ? [
                'exception' => get_class($e),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ] : null,
        ], $statusCode);
    }
}

