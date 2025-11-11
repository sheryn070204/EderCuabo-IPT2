<?php

namespace App\Http\Controllers;

use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class StudentController extends Controller
{
    public function index(Request $request)
    {
        try {
            $query = Student::query();

            // Filter out archived records unless specifically requested
            if (!$request->boolean('include_archived')) {
                $query->where('is_archived', false);
            }

            if ($request->filled('department')) {
                $deptFilter = $request->input('department');
                \Log::info('Department filter:', ['filter' => $deptFilter]);
                $query->where('department', $deptFilter);
            }
            if ($request->filled('course')) {
                $courseFilter = $request->input('course');
                \Log::info('Course filter:', ['filter' => $courseFilter]);
                $query->where('course', $courseFilter);
            }
            if ($request->filled('search')) {
                $search = $request->input('search');
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%$search%")
                      ->orWhere('student_id', 'like', "%$search%");
                });
            }

            $results = $query->orderBy('id', 'desc')->get();
            \Log::info('Student query results:', ['count' => $results->count()]);
            
            return response()->json($results);
        } catch (\Exception $e) {
            \Log::error('Student index error:', ['error' => $e->getMessage()]);
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function store(Request $request)  //this creates new student
    {
        try {
            $data = $request->validate([ //validating the input data
                'student_id' => 'required|string|max:50|unique:students,student_id',
                'name' => 'required|string|max:255',
                'email' => 'required|email|unique:students,email',
                'phone' => 'required|string|max:20',
                'gender' => 'required|in:Male,Female',
                'date_of_birth' => 'nullable|date',
                'home_address' => 'required|string|max:255',
                'course' => 'required|string|max:255',
                'department' => 'required|string|max:255',
                'academic_year' => 'required|string|max:20',
                'guardian_name' => 'nullable|string|max:255',
                
            ]);
            $student = Student::create($data);
            return response()->json(['message' => 'Created', 'data' => $student], 201);
        } catch (ValidationException $e) {
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422);
        }
    }

    public function update(Request $request, Student $student) //this updates existing student
    {
        try {
            $data = $request->validate([ //validating the input data
                'student_id' => 'sometimes|string|max:50|unique:students,student_id,' . $student->id,
                'name' => 'sometimes|string|max:255',
                'email' => 'sometimes|email|unique:students,email,' . $student->id,
                'phone' => 'sometimes|string|max:20',
                'gender' => 'sometimes|in:Male,Female',
                'date_of_birth' => 'sometimes|date|nullable',
                'home_address' => 'sometimes|string|max:255',
                'course' => 'sometimes|string|max:255',
                'department' => 'sometimes|string|max:255',
                'academic_year' => 'sometimes|string|max:20',
                'guardian_name' => 'sometimes|nullable|string|max:255',
            ]);
            $student->update($data);
            return response()->json(['message' => 'Updated', 'data' => $student]);
        } catch (ValidationException $e) {
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422);
        }
    }

    public function destroy(Student $student) //this archives a student record
    {
        try {
            // Archive instead of delete
            $student->update(['is_archived' => true]);
            return response()->json(['message' => 'Student archived successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Error archiving student', 'error' => $e->getMessage()], 500);
        }
    }

    public function restore(Student $student) //this restores an archived student
    {
        try {
            $student->update(['is_archived' => false]);
            return response()->json(['message' => 'Student restored successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Error restoring student', 'error' => $e->getMessage()], 500);
        }
    }
}