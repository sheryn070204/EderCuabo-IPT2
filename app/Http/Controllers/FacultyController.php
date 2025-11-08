<?php

namespace App\Http\Controllers;

use App\Models\Faculty;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

// ========================================
// FACULTY CONTROLLER
// ========================================
// What it does: Handles creating, updating, and listing faculty records
class FacultyController extends Controller
{
    // List all faculty (with filters)
    public function index(Request $request)
    {
        try {
            $query = Faculty::query();

            // Filter out archived records
            if (!$request->boolean('include_archived')) {
                $query->where('is_archived', false);
            }

            // Filter by department
            if ($request->filled('department')) {
                $deptFilter = $request->input('department');
                $query->where('department', $deptFilter);
            }
        
            // Search by name or faculty_id
            if ($request->filled('search')) {
                $search = $request->input('search');
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%$search%")
                      ->orWhere('faculty_id', 'like', "%$search%");
                });
            }

            $results = $query->orderBy('id', 'desc')->get();
            return response()->json($results);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    // ========================================
    // CREATE FACULTY RECORD
    // ========================================
    // ADMIN: Can create faculty with Faculty ID
    // FACULTY: Can enroll themselves (without Faculty ID - admin assigns it later)
    public function store(Request $request)
    {
        try {
            // Validate form data
            $data = $request->validate([ 
                'faculty_id' => 'nullable|string|max:50|unique:faculty,faculty_id',  // Optional - admin assigns if not provided
                'name' => 'required|string|max:255',
                'email' => 'required|email|unique:faculty,email',  // Must be unique
                'phone' => 'required|string|max:20',
                'gender' => 'required|in:Male,Female',
                'home_address' => 'required|string|max:255',
                'department' => 'required|string|max:255',
            ]);
            
            // If faculty_id is empty, set it to null (admin will assign it later)
            if (empty($data['faculty_id']) || trim($data['faculty_id']) === '') {
                $data['faculty_id'] = null;
            }
            
            // Create faculty record in database
            $faculty = Faculty::create($data);
            return response()->json(['message' => 'Created', 'data' => $faculty], 201);
        } catch (ValidationException $e) {
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422);
        }
    }

    // Update faculty record
    public function update(Request $request, Faculty $faculty)
    {
        try {
            // Validate form data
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

    // Archive faculty record (ADMIN ONLY)
    public function destroy(Faculty $faculty)
    {
        try {
            // Archive instead of delete (soft delete)
            $faculty->update(['is_archived' => true]);
            return response()->json(['message' => 'Faculty archived successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Error archiving faculty', 'error' => $e->getMessage()], 500);
        }
    }
}