<?php

namespace App\Http\Controllers;

use App\Models\Faculty;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class FacultyController extends Controller //controller for managing faculty records
{
    public function index(Request $request) //list all faculty, optionally filtered by department or search term
    {
        try { //start try block to catch exceptions
            $query = Faculty::query(); //start a new query on the Faculty model

            // Filter out archived records unless specifically requested
            if (!$request->boolean('include_archived')) { //filtering out archived records
                $query->where('is_archived', false); //only include non-archived records
            }

            if ($request->filled('department')) { //checking if department filter is provided
                $deptFilter = $request->input('department'); //getting the department filter value
                \Log::info('Department filter:', ['filter' => $deptFilter]); //logging the department filter
                $query->where('department', $deptFilter); //applying the department filter to the query
            }
        
            if ($request->filled('search')) { //checking if search term is provided
                $search = $request->input('search'); //getting the search term
                $query->where(function ($q) use ($search) { //applying search filter to name and faculty_id fields
                    $q->where('name', 'like', "%$search%") //searching by name
                      ->orWhere('faculty_id', 'like', "%$search%"); //searching by faculty_id
                });
            }

            $results = $query->orderBy('id', 'desc')->get(); //executing the query and ordering results by id descending
            \Log::info('Faculty query results:', ['count' => $results->count()]); //logging the count of results
            
            return response()->json($results); //returning the results as JSON response
        } catch (\Exception $e) { //catching any exceptions
            \Log::error('Faculty index error:', ['error' => $e->getMessage()]); //logging the error message
            return response()->json(['error' => $e->getMessage()], 500); //returning error response
        }
    }

    public function store(Request $request) //this creates new faculty
    {
        try {
            $data = $request->validate([ //validating the input data
                'faculty_id' => 'required|string|max:50|unique:faculty,faculty_id',
                'name' => 'required|string|max:255',
                'email' => 'required|email|unique:faculty,email',
                'phone' => 'required|string|max:20',
                'gender' => 'required|in:Male,Female',
                // Optional: capture date of birth as a date (YYYY-MM-DD)
                'date_of_birth' => 'nullable|date',
                'home_address' => 'required|string|max:255',
                'department' => 'required|string|max:255',
                
            ]);
            $faculty = Faculty::create($data); //creating the faculty record
            return response()->json(['message' => 'Created', 'data' => $faculty], 201); //returning success response
        } catch (ValidationException $e) { //catching validation exceptions
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422); //returning error response
        }
    }

    public function update(Request $request, Faculty $faculty) //this updates existing faculty
    {
        try {
            $data = $request->validate([ //validating the input data
                'faculty_id' => 'sometimes|string|max:50|unique:faculty,faculty_id,' . $faculty->id,
                'name' => 'sometimes|string|max:255',
                'email' => 'sometimes|email|unique:faculty,email,' . $faculty->id,
                'phone' => 'sometimes|string|max:20',
                'gender' => 'sometimes|in:Male,Female',
                // Optional: allow updating date of birth
                'date_of_birth' => 'sometimes|date|nullable',
                'home_address' => 'required|string|max:255',
                'department' => 'sometimes|string|max:255',
            ]);
            $faculty->update($data); //updating the faculty record
            return response()->json(['message' => 'Updated', 'data' => $faculty]); //returning success response
        } catch (ValidationException $e) { //catching validation exceptions
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422); //returning error response
        }
    }

    public function destroy(Faculty $faculty) //this archives a faculty record
    {
        try { //start try block to catch exceptions
            // Archive instead of delete
            $faculty->update(['is_archived' => true]);
            return response()->json(['message' => 'Faculty archived successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Error archiving faculty', 'error' => $e->getMessage()], 500);
        }
    }

    public function restore(Faculty $faculty) //this restores an archived faculty
    {
        try {
            $faculty->update(['is_archived' => false]);
            return response()->json(['message' => 'Faculty restored successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Error restoring faculty', 'error' => $e->getMessage()], 500);
        }
    }
}