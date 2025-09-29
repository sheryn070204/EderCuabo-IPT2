<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;




Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// Simple test route
Route::get('test', function () {
    return response()->json(['message' => 'API is working!']);
});

// API routes for users
Route::apiResource('users', UserController::class);