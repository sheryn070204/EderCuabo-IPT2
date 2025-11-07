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
            // Validates the input data
            // NOTE: faculty_id is optional - if not provided, admin will assign it later
            // This allows faculty to enroll themselves without needing an ID upfront
            $data = $request->validate([ 
                'faculty_id' => 'nullable|string|max:50|unique:faculty,faculty_id',  // Optional - admin will assign if not provided
                'name' => 'required|string|max:255',  // Required - faculty's full name
                'email' => 'required|email|unique:faculty,email',  // Required - must be unique
                'phone' => 'required|string|max:20',  // Required - faculty's phone number
                'gender' => 'required|in:Male,Female',  // Required - faculty's gender
                'home_address' => 'required|string|max:255',  // Required - faculty's home address
                'department' => 'required|string|max:255',  // Required - faculty's department
            ]);
            
            // SECURITY: Check if non-admin user is trying to create a record
            // For now, we allow faculty to create their own record
            // In production, you would check the authenticated user's email here
            // Example: if (!Auth::user()->isAdmin() && Auth::user()->email !== $data['email']) { reject }
            
            // If faculty_id is not provided (null or empty string), set it to null
            // Admin will assign the Faculty ID later
            // This allows faculty to enroll themselves without needing an ID upfront
            if (empty($data['faculty_id']) || trim($data['faculty_id']) === '') {
                $data['faculty_id'] = null;  // Allow null - admin will assign later
            }
            
            // Creates the faculty record in the database
            $faculty = Faculty::create($data);
            return response()->json(['message' => 'Created', 'data' => $faculty], 201); //returning success response
        } catch (ValidationException $e) { //catching validation exceptions
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422); //returning error response
        }
    }

    public function update(Request $request, Faculty $faculty) //this updates existing faculty
    {
        try {
            // SECURITY: Check if non-admin user is trying to edit someone else's record
            // For now, we allow faculty to edit their own record (by email match)
            // In production, you would check: Auth::user()->isAdmin() || Auth::user()->email === $faculty->email
            // For this implementation, we'll allow the update (frontend will handle the restriction)
            
            $data = $request->validate([ //validating the input data
                'faculty_id' => 'sometimes|string|max:50|unique:faculty,faculty_id,' . $faculty->id,
                'name' => 'sometimes|string|max:255',
                'email' => 'sometimes|email|unique:faculty,email,' . $faculty->id,
                'phone' => 'sometimes|string|max:20',
                'gender' => 'sometimes|in:Male,Female',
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
}