<?php

namespace App\Http\Controllers;

use App\Models\Faculty;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class FacultyController extends Controller
{
    public function index(Request $request)
    {
        try {
            $query = Faculty::query();

            // Filter out archived records unless specifically requested
            if (!$request->boolean('include_archived')) {
                $query->where('is_archived', false);
            }

            if ($request->filled('department')) {
                $deptFilter = $request->input('department');
                \Log::info('Department filter:', ['filter' => $deptFilter]);
                $query->where('department', $deptFilter);
            }
        
            if ($request->filled('search')) {
                $search = $request->input('search');
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%$search%")
                      ->orWhere('faculty_id', 'like', "%$search%");
                });
            }

            $results = $query->orderBy('id', 'desc')->get();
            \Log::info('Faculty query results:', ['count' => $results->count()]);
            
            return response()->json($results);
        } catch (\Exception $e) {
            \Log::error('Faculty index error:', ['error' => $e->getMessage()]);
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function store(Request $request)
    {
        try {
            $data = $request->validate([
                'faculty_id' => 'required|string|max:50|unique:faculty,faculty_id',
                'name' => 'required|string|max:255',
                'email' => 'required|email|unique:faculty,email',
                'phone' => 'required|string|max:20',
                'gender' => 'required|in:Male,Female',
                'home_address' => 'required|string|max:255',
                'department' => 'required|string|max:255',
                
            ]);
            $faculty = Faculty::create($data);
            return response()->json(['message' => 'Created', 'data' => $faculty], 201);
        } catch (ValidationException $e) {
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422);
        }
    }

    public function update(Request $request, Faculty $faculty)
    {
        try {
            $data = $request->validate([
                'faculty_id' => 'sometimes|string|max:50|unique:faculty,faculty_id,' . $faculty->id,
                'name' => 'sometimes|string|max:255',
                'email' => 'sometimes|email|unique:faculty,email,' . $faculty->id,
                'phone' => 'sometimes|string|max:20',
                'gender' => 'sometimes|in:Male,Female',
                'home_address' => 'required|string|max:255',
                'department' => 'sometimes|string|max:255',
            ]);
            $faculty->update($data);
            return response()->json(['message' => 'Updated', 'data' => $faculty]);
        } catch (ValidationException $e) {
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422);
        }
    }

    public function destroy(Faculty $faculty)
    {
        try {
            // Archive instead of delete
            $faculty->update(['is_archived' => true]);
            return response()->json(['message' => 'Faculty archived successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Error archiving faculty', 'error' => $e->getMessage()], 500);
        }
    }
}