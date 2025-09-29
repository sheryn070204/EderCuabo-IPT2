<?php

namespace App\Http\Controllers;

use App\Models\Signup;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class SignupController extends Controller
{
    // GET - Fetch all signups
    public function index()
    {
        return response()->json(Signup::all());
    }

    // POST - Create new signup
    public function store(Request $request)
    {
        try {
            $validatedData = $request->validate([
                'first_name' => 'required|string|max:255',
                'last_name'  => 'required|string|max:255',
                'email'      => 'required|email|unique:signup,email',
                'password'   => 'required|string|min:6'
            ]);

            // Model will handle password hashing automatically
            $signup = Signup::create($validatedData);

            return response()->json([
                'message' => 'Signup successful!',
                'data' => $signup
            ], 201);

        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error occurred',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // GET - Show specific signup
    public function show($id)
    {
        try {
            $signup = Signup::findOrFail($id);
            return response()->json($signup);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Signup not found'
            ], 404);
        }
    }

    // PUT/PATCH - Update signup
    public function update(Request $request, $id)
    {
        try {
            $signup = Signup::findOrFail($id);

            $validatedData = $request->validate([
                'first_name' => 'sometimes|string|max:255',
                'last_name'  => 'sometimes|string|max:255',
                'email'      => 'sometimes|email|unique:signup,email,' . $id,
                'password'   => 'sometimes|string|min:6'
            ]);

            // Model will handle password hashing automatically
            $signup->update($validatedData);

            return response()->json([
                'message' => 'Updated successfully!',
                'data' => $signup
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error occurred',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // DELETE - Delete signup
    public function destroy($id)
    {
        try {
            $signup = Signup::findOrFail($id);
            $signup->delete();

            return response()->json([
                'message' => 'Deleted successfully!'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Signup not found'
            ], 404);
        }
    }
}