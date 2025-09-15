<?php

namespace App\Http\Controllers;

use App\Models\Signup;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Illuminate\Database\Eloquent\Model;

class SignupController extends Controller
{
    // GET - Fetch all signups
    public function index()
    {
        $signups = Signup::all();
        return response()->json($signups);
    }

    // POST - Create new signup
    public function store(Request $request)
    {
        try {
            $validatedData = $request->validate([
                'first_name' => 'required|string|max:255',
                'last_name' => 'required|string|max:255',
                'email' => 'required|email|unique:signup,email',
                'password' => 'required|string|min:6'
            ]);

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
        }
    }

    // GET - Show specific signup
    public function show($id)
    {
        $signup = Signup::findOrFail($id);
        return response()->json($signup);
    }

    // PUT - Update signup
    public function update(Request $request, $id)
    {
        $signup = Signup::findOrFail($id);
        
        $validatedData = $request->validate([
            'first_name' => 'string|max:255',
            'last_name' => 'string|max:255',
            'email' => 'email|unique:signup,email,' . $id,
            'password' => 'string|min:6'
        ]);

        $signup->update($validatedData);

        return response()->json([
            'message' => 'Updated successfully!',
            'data' => $signup
        ]);
    }

    // DELETE - Delete signup
    public function destroy($id)
    {
        $signup = Signup::findOrFail($id);
        $signup->delete();

        return response()->json([
            'message' => 'Deleted successfully!'
        ]);
    }
}