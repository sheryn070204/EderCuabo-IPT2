<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use App\Http\Controllers\SignupController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\DepartmentCourseController;
use App\Http\Controllers\FacultyController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\AcademicYearController;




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
// Restore endpoints
Route::post('students/{student}/restore', [StudentController::class, 'restore']);
Route::post('faculties/{faculty}/restore', [FacultyController::class, 'restore']);
// Departments & Courses
Route::get('departments', [DepartmentCourseController::class, 'departments']);
Route::post('departments', [DepartmentCourseController::class, 'createDepartment']);
Route::patch('departments/{department}', [DepartmentCourseController::class, 'updateDepartment']);
Route::delete('departments/{department}', [DepartmentCourseController::class, 'destroyDepartment']);
Route::get('courses', [DepartmentCourseController::class, 'courses']);
Route::post('courses', [DepartmentCourseController::class, 'createCourse']);
Route::patch('courses/{course}', [DepartmentCourseController::class, 'updateCourse']);
Route::delete('courses/{course}', [DepartmentCourseController::class, 'destroyCourse']);
// Academic Years
Route::apiResource('academic-years', AcademicYearController::class)->only(['index','store','update','destroy']);
Route::post('academic-years/{academic_year}/restore', [AcademicYearController::class, 'restore']);
// Restore endpoints for departments and courses
Route::post('departments/{department}/restore', [DepartmentCourseController::class, 'restoreDepartment']);
Route::post('courses/{course}/restore', [DepartmentCourseController::class, 'restoreCourse']);

// Reports
Route::get('reports/students', [ReportController::class, 'students']);
Route::get('reports/faculties', [ReportController::class, 'faculties']);
