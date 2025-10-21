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

            // Generate unique admin_id
            $validatedData['admin_id'] = $this->generateAdminId($validatedData['first_name'], $validatedData['last_name']);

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

    private function generateAdminId($firstName, $lastName)
    {
        // Generate admin ID format: ADM + first 3 letters of first name + first 3 letters of last name + random 3 digits
        $prefix = 'ADM';
        $firstPart = strtoupper(substr($firstName, 0, 3));
        $lastPart = strtoupper(substr($lastName, 0, 3));
        $randomDigits = str_pad(rand(1, 999), 3, '0', STR_PAD_LEFT);
        
        $adminId = $prefix . $firstPart . $lastPart . $randomDigits;
        
        // Ensure uniqueness
        while (Signup::where('admin_id', $adminId)->exists()) {
            $randomDigits = str_pad(rand(1, 999), 3, '0', STR_PAD_LEFT);
            $adminId = $prefix . $firstPart . $lastPart . $randomDigits;
        }
        
        return $adminId;
    }

    // POST - Login using email/password (simple session-less demo)
    public function login(Request $request)
    {
        try {
            $credentials = $request->validate([
                'email' => 'required|email',
                'password' => 'required|string'
            ]);

            $user = Signup::where('email', $credentials['email'])->first();
            if (!$user) {
                return response()->json(['message' => 'Invalid credentials'], 401);
            }

            if (!\Hash::check($credentials['password'], $user->password)) {
                return response()->json(['message' => 'Invalid credentials'], 401);
            }

            // For simplicity, return user data; in real apps return token/session
            return response()->json([
                'message' => 'Login successful',
                'data' => [
                    'id' => $user->id,
                    'admin_id' => $user->admin_id,
                    'first_name' => $user->first_name,
                    'last_name' => $user->last_name,
                    'email' => $user->email
                ]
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

    // GET - Dashboard statistics
    public function dashboardStats()
    {
        try { //To count the students, departments, and faculties chucuh
            $studentCount = \App\Models\Student::count();
            $departmentCount = \App\Models\Department::count();
            $facultyCount = \App\Models\Faculty::count(); 
            
            // Students per department for bar chart
            $studentsByDept = \App\Models\Student::selectRaw('department, COUNT(*) as count')
                ->groupBy('department')
                ->get()
                ->pluck('count', 'department');

            // Faculties per department for bar chart
            $facultiesByDept = \App\Models\Faculty::selectRaw('department, COUNT(*) as count')
                ->groupBy('department')
                ->get()
                ->pluck('count', 'department');

            return response()->json([
                'students' => $studentCount,
                'departments' => $departmentCount,
                'faculties' => $facultyCount,
                'students_by_department' => $studentsByDept,
                'faculties_by_department' => $facultiesByDept
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error occurred',
                'error' => $e->getMessage()
            ], 500);
        }
    }

}