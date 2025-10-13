<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use App\Http\Controllers\SignupController;
use App\Http\Controllers\StudentController;




Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// Removed incorrect protected route for "signups"

// Simple test route
Route::get('test', function () {
    return response()->json(['message' => 'API is working!']);
});

// API routes
Route::apiResource('users', UserController::class);
Route::apiResource('signup', SignupController::class);
Route::post('login', [SignupController::class, 'login']);
Route::apiResource('students', StudentController::class)->only(['index','store','update','destroy']);