<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\SignupController;

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// Test routes for debugging
Route::get('test-db', function() {
    try {
        \DB::connection()->getPdo();
        $count = \DB::table('signup')->count();
        return response()->json([
            'message' => 'Database connected successfully!',
            'signup_count' => $count
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'message' => 'Database connection failed',
            'error' => $e->getMessage()
        ]);
    }
});

Route::get('test-insert', function() {
    try {
        \DB::table('signup')->insert([
            'first_name' => 'Test',
            'last_name' => 'User',
            'email' => 'test' . time() . '@test.com',
            'password' => 'testpass',
            'created_at' => now(),
            'updated_at' => now()
        ]);
        
        return response()->json(['message' => 'Test data inserted successfully!']);
    } catch (\Exception $e) {
        return response()->json(['error' => $e->getMessage()]);
    }
});
//Get all the data
Route::get('signups', function() {
    $signups = \DB::table('signup')->get();
    return response()->json($signups);
});

// Get a specific signup by ID
Route::get('signups/{id}', function($id) {
    $signup = DB::table('signup')->find($id);
    if (!$signup) return response()->json(['message' => 'Not found'], 404);
    return $signup;
});

// Your main signup route
Route::post('signups', function(Request $request) {
    try {
        \Log::info('Signup attempt started');
        \Log::info('Request data:', $request->all());
        
        $validatedData = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|unique:signup,email',
            'password' => 'required|string|min:6'
        ]);

        \Log::info('Validation passed:', $validatedData);

        $id = \DB::table('signup')->insertGetId([
            'first_name' => $validatedData['first_name'],
            'last_name' => $validatedData['last_name'],
            'email' => $validatedData['email'],
            'password' => $validatedData['password'],
            'created_at' => now(),
            'updated_at' => now()
        ]);

        \Log::info('Data inserted with ID: ' . $id);
        
        return response()->json([
            'message' => 'Signup successful!',
            'id' => $id
        ], 201);
        
    } catch (\Exception $e) {
        \Log::error('Signup failed: ' . $e->getMessage());
        return response()->json([
            'message' => 'Error: ' . $e->getMessage()
        ], 500);
    }
});


// Update signup
Route::put('signups/{id}', function (Request $request, $id) {
    try {
        $validatedData = $request->validate([
            'first_name' => 'sometimes|string|max:255',
            'last_name'  => 'sometimes|string|max:255',
            'email'      => 'sometimes|email|unique:signup,email,' . $id,
            'password'   => 'sometimes|string|min:6'
        ]);

        $updated = \DB::table('signup')
            ->where('id', $id)
            ->update(array_merge($validatedData, ['updated_at' => now()]));

        if ($updated) {
            return response()->json(['message' => 'Updated successfully']);
        } else {
            return response()->json(['message' => 'Not found or no changes'], 404);
        }
    } catch (\Exception $e) {
        return response()->json(['error' => $e->getMessage()], 500);
    }
});

// Delete signup
Route::delete('signups/{id}', function ($id) {
    try {
        $deleted = \DB::table('signup')->where('id', $id)->delete();

        if ($deleted) {
            return response()->json(['message' => 'Deleted successfully']);
        } else {
            return response()->json(['message' => 'Not found'], 404);
        }
    } catch (\Exception $e) {
        return response()->json(['error' => $e->getMessage()], 500);
    }
});
