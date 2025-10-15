<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Department;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class DepartmentCourseController extends Controller
{
    public function departments()
    {
        return response()->json(Department::orderBy('name')->get());
    }

    public function createDepartment(Request $request)
    {
        try {
            $data = $request->validate(['name' => 'required|string|max:255|unique:departments,name']);
            $dep = Department::create($data);
            return response()->json(['message' => 'Created', 'data' => $dep], 201);
        } catch (ValidationException $e) {
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422);
        }
    }

    public function updateDepartment(Request $request, Department $department)
    {
        try {
            $data = $request->validate(['name' => 'required|string|max:255|unique:departments,name,' . $department->id]);
            $department->update($data);
            return response()->json(['message' => 'Updated', 'data' => $department]);
        } catch (ValidationException $e) {
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422);
        }
    }

    public function courses(Request $request)
    {
        $query = Course::with('department')->orderBy('name');
        if ($request->filled('department_id')) {
            $query->where('department_id', (int)$request->input('department_id'));
        }
        return response()->json($query->get());
    }

    public function createCourse(Request $request)
    {
        try {
            $data = $request->validate([
                'department_id' => 'required|exists:departments,id',
                'name' => 'required|string|max:255',
            ]);
            $course = Course::create($data);
            $course->load('department');
            return response()->json(['message' => 'Created', 'data' => $course], 201);
        } catch (ValidationException $e) {
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422);
        }
    }

    public function updateCourse(Request $request, Course $course)
    {
        try {
            $data = $request->validate([
                'department_id' => 'sometimes|exists:departments,id',
                'name' => 'required|string|max:255',
            ]);
            $course->update($data);
            $course->load('department');
            return response()->json(['message' => 'Updated', 'data' => $course]);
        } catch (ValidationException $e) {
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422);
        }
    }
}