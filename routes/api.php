<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use App\Http\Controllers\SignupController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\DepartmentCourseController;
use App\Http\Controllers\FacultyController;
use App\Http\Controllers\ReportController;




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
Route::patch('signup/{signup}', [SignupController::class, 'update']);
Route::get('dashboard-stats', [SignupController::class, 'dashboardStats']);
Route::apiResource('students', StudentController::class)->only(['index','store','update','destroy']);
Route::apiResource('faculties', FacultyController::class)->only(['index','store','update','destroy']);
// Departments & Courses
Route::get('departments', [DepartmentCourseController::class, 'departments']);
Route::post('departments', [DepartmentCourseController::class, 'createDepartment']);
Route::patch('departments/{department}', [DepartmentCourseController::class, 'updateDepartment']);
Route::delete('departments/{department}', [DepartmentCourseController::class, 'destroyDepartment']);
Route::get('courses', [DepartmentCourseController::class, 'courses']);
Route::post('courses', [DepartmentCourseController::class, 'createCourse']);
Route::patch('courses/{course}', [DepartmentCourseController::class, 'updateCourse']);
Route::delete('courses/{course}', [DepartmentCourseController::class, 'destroyCourse']);

// Reports
Route::get('reports/students', [ReportController::class, 'students']);
Route::get('reports/faculties', [ReportController::class, 'faculties']);
