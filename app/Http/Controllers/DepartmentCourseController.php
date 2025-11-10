<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Department;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class DepartmentCourseController extends Controller
{
    public function departments(Request $request) //list all departments
    {
        $query = Department::orderBy('name');
        
        // Filter out archived records unless specifically requested
        if (!$request->boolean('include_archived')) {
            $query->where('is_archived', false);
        }
        
        return response()->json($query->get()); //returning departments ordered by name
    }

    public function createDepartment(Request $request) //this creates new department
    {
        try { //validation area
            $data = $request->validate(['name' => 'required|string|max:255|unique:departments,name']); //validating the name field
            $dep = Department::create($data); //creating the department
            return response()->json(['message' => 'Created', 'data' => $dep], 201); //returning success response
        } catch (ValidationException $e) { //catching validation exceptions
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422); //returning error response
        }
    }

    public function updateDepartment(Request $request, Department $department) //this updates existing department
    {
        try {
            $data = $request->validate(['name' => 'required|string|max:255|unique:departments,name,' . $department->id]); //validating the name field with unique rule excluding current department
            $department->update($data); //updating the department
            return response()->json(['message' => 'Updated', 'data' => $department]); //returning success response
        } catch (ValidationException $e) { //catching validation exceptions
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422); //returning error response
        }
    }

    public function destroyDepartment(Department $department) //this archives a department record
    {
        try {
            // Archive instead of delete
            $department->update(['is_archived' => true]);
            return response()->json(['message' => 'Department archived successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Error archiving department', 'error' => $e->getMessage()], 500);
        }
    }

    public function restoreDepartment(Department $department) //this restores an archived department
    {
        try {
            $department->update(['is_archived' => false]);
            return response()->json(['message' => 'Department restored successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Error restoring department', 'error' => $e->getMessage()], 500);
        }
    }

    public function courses(Request $request) //list all courses, optionally filtered by department
    {
        $query = Course::with('department')->orderBy('name'); //eager loading department relationship and ordering by name
        
        // Filter out archived records unless specifically requested
        if (!$request->boolean('include_archived')) {
            $query->where('is_archived', false);
        }
        
        if ($request->filled('department_id')) { //checking if department_id is provided
            $query->where('department_id', (int)$request->input('department_id')); //filtering courses by department_id
        }
        return response()->json($query->get()); //returning the list of courses
    }

    public function createCourse(Request $request) //this creates newcourse
    {
        try {
            $data = $request->validate([ //validating the input data
                'department_id' => 'required|exists:departments,id', //department_id must exist in departments table
                'name' => 'required|string|max:255', //name is required string with max length 255
            ]);
            $course = Course::create($data); //creating the course
            $course->load('department'); //eager loading the department relationship
            return response()->json(['message' => 'Created', 'data' => $course], 201); //returning success response
        } catch (ValidationException $e) { //catching validation exceptions
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422); //returning error response
        }
    }

    public function updateCourse(Request $request, Course $course) //this updates existing course
    {
        try {
            $data = $request->validate([ //validating the input data
                'department_id' => 'sometimes|exists:departments,id', //department selection
                'name' => 'required|string|max:255', 
            ]);
            $course->update($data); //updating the course
            $course->load('department'); 
            return response()->json(['message' => 'Updated', 'data' => $course]); // success response
        } catch (ValidationException $e) { 
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422); //returning error response
        }
    }

    public function destroyCourse(Course $course) //this archives a course record
    {
        try {
            // Archive instead of delete
            $course->update(['is_archived' => true]);
            return response()->json(['message' => 'Course archived successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Error archiving course', 'error' => $e->getMessage()], 500);
        }
    }

    public function restoreCourse(Course $course) //this restores an archived course
    {
        try {
            $course->update(['is_archived' => false]);
            return response()->json(['message' => 'Course restored successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Error restoring course', 'error' => $e->getMessage()], 500);
        }
    }
}