<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BlogController;
use App\Http\Middleware\EnsureUserIsAdmin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth routes
    Route::post('/logout', [AuthController::class, 'logout']);

    // User routes
    Route::get('/blogs/unseen', [BlogController::class, 'getUnseen']);
    Route::post('/blogs/{blog}/view', [BlogController::class, 'markAsViewed']);

    // Admin routes
    Route::middleware([EnsureUserIsAdmin::class])->group(function () {
        Route::get('/blogs', [BlogController::class, 'index']);
        Route::post('/blogs', [BlogController::class, 'store']);
        Route::match(['put', 'post'], '/blogs/{blog}', [BlogController::class, 'update'])->where('blog', '[0-9]+');
        Route::delete('/blogs/{blog}', [BlogController::class, 'destroy']);
    });
});
