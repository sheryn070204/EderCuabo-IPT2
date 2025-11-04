<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Department;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class DepartmentCourseController extends Controller
{
    public function departments() //list all departments
    {
        return response()->json(Department::orderBy('name')->get()); //returning departments ordered by name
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

    public function courses(Request $request) //list all courses, optionally filtered by department
    {
        $query = Course::with('department')->orderBy('name'); //eager loading department relationship and ordering by name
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
                'department_id' => 'sometimes|exists:departments,id', //department_id must exist in departments table if provided
                'name' => 'required|string|max:255',
            ]);
            $course->update($data); //updating the course
            $course->load('department'); //eager loading the department relationship
            return response()->json(['message' => 'Updated', 'data' => $course]); //returning success response
        } catch (ValidationException $e) { //catching validation exceptions
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422); //returning error response
        }
    }
}