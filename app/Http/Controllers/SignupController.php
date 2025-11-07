<?php
// PHP opening tag - tells the server this is a PHP file

namespace App\Http\Controllers;
// Declares this class belongs to the App\Http\Controllers namespace
// This organizes the code and prevents naming conflicts with other classes

use App\Models\Signup;
// Imports the Signup model class so we can use it in this controller
// The Signup model represents the 'signup' database table

use Illuminate\Http\Request;
// Imports Laravel's Request class to handle HTTP requests
// Used to get data from POST, GET, PUT, PATCH, DELETE requests

use Illuminate\Validation\ValidationException;
// Imports ValidationException class to catch validation errors
// Thrown when form validation fails

class SignupController extends Controller
// Defines the SignupController class that extends Laravel's base Controller
// This controller handles all signup-related operations (CRUD + login + dashboard stats)
{
    // GET - Fetch all signups
    // This method handles GET requests to retrieve all signup records
    public function index()
    {
        // Signup::all() - Queries the database to get ALL records from the 'signup' table
        // response()->json() - Converts the data to JSON format and returns it as HTTP response
        return response()->json(Signup::all());
    }

    // POST - Create new signup
    // This method handles POST requests to create a new user account
    // SECURITY: Only admins can create admin accounts - regular users default to 'student' role
    public function store(Request $request)
    {
        // try-catch block: Attempts to execute code, catches errors if they occur
        try {
            // Validates the incoming request data according to the rules below
            // If validation fails, it throws a ValidationException
            $validatedData = $request->validate([
                'first_name' => 'required|string|max:255',  // Must be provided, string type, max 255 characters
                'last_name'  => 'required|string|max:255',  // Must be provided, string type, max 255 characters
                'email'      => 'required|email|unique:signup,email',  // Must be provided, valid email format, unique in signup table
                'password'   => 'required|string|min:6',  // Must be provided, string type, minimum 6 characters
                'role'       => 'sometimes|string|in:admin,student,faculty'  // Optional, but if provided must be one of: admin, student, faculty
            ]);

            // SECURITY CHECK: Prevent non-admins from creating admin accounts
            // Gets the current user from request (if authenticated via token/session)
            // For now, we check if role is being set to 'admin' - if so, we need to verify admin permission
            // In a real app, you'd check the authenticated user's role here
            // For this implementation, we'll only allow 'admin' role if explicitly authorized
            // Default behavior: Set role to 'student' for security
            if (isset($validatedData['role']) && $validatedData['role'] === 'admin') {
                // SECURITY: Only allow admin role creation if request comes from authenticated admin
                // In production, check: Auth::user()->role === 'admin'
                // For now, we'll reject admin role creation from public signup
                // Admins should be created through a separate admin panel or by existing admins
                unset($validatedData['role']);  // Remove 'admin' role - force default to 'student'
            }

            // Sets default role to 'student' if not provided
            // This ensures new users cannot accidentally get admin privileges
            if (!isset($validatedData['role'])) {
                $validatedData['role'] = 'student';  // Default role is 'student' for security
            }

            // Generates a unique admin_id using the user's first and last name
            // Calls the private generateAdminId() method and stores result in validatedData array
            $validatedData['admin_id'] = $this->generateAdminId($validatedData['first_name'], $validatedData['last_name']);

            // Creates a new record in the 'signup' table with the validated data
            // The Signup model's setPasswordAttribute() method automatically hashes the password
            $signup = Signup::create($validatedData);

            // Returns a JSON response with success message and the created signup data
            // HTTP status code 201 means "Created" - indicates successful resource creation
            return response()->json([
                'message' => 'Signup successful!',  // Success message for the frontend
                'data' => $signup  // The newly created signup record
            ], 201);

        } catch (ValidationException $e) {
            // Catches validation errors (e.g., email already exists, password too short)
            // Returns HTTP status 422 (Unprocessable Entity) - means validation failed
            return response()->json([
                'message' => 'Validation failed',  // Error message
                'errors' => $e->errors()  // Detailed validation error messages (e.g., "Email already taken")
            ], 422);
        } catch (\Exception $e) {
            // Catches any other unexpected errors (database errors, etc.)
            // Returns HTTP status 500 (Internal Server Error) - means server-side error
            return response()->json([
                'message' => 'Error occurred',  // Generic error message
                'error' => $e->getMessage()  // The actual error message for debugging
            ], 500);
        }
    }

    // GET - Show specific signup
    // This method handles GET requests to retrieve a single signup record by ID
    public function show($id)
    {
        try {
            // findOrFail($id) - Searches for a signup record with the given ID
            // If not found, it automatically throws a ModelNotFoundException
            $signup = Signup::findOrFail($id);
            
            // Returns the found signup record as JSON response
            // HTTP status 200 (OK) is returned by default
            return response()->json($signup);
        } catch (\Exception $e) {
            // Catches the exception if signup with that ID doesn't exist
            // Returns HTTP status 404 (Not Found) - means resource doesn't exist
            return response()->json([
                'message' => 'Signup not found'  // Error message indicating record not found
            ], 404);
        }
    }

    // PUT/PATCH - Update signup
    // This method handles PUT or PATCH requests to update an existing signup record
    // SECURITY: Prevents non-admins from changing their role to 'admin'
    public function update(Request $request, $id)
    {
        try {
            // Finds the signup record with the given ID, throws exception if not found
            $signup = Signup::findOrFail($id);

            // Validates the incoming request data
            // 'sometimes' means the field is optional - only validate if it's present in the request
            $validatedData = $request->validate([
                'first_name' => 'sometimes|string|max:255',  // Optional, but if provided must be string, max 255
                'last_name'  => 'sometimes|string|max:255',  // Optional, but if provided must be string, max 255
                'email'      => 'sometimes|email|unique:signup,email,' . $id,  // Optional, but if provided must be unique (except for current record)
                'password'   => 'sometimes|string|min:6',  // Optional, but if provided must be at least 6 characters
                'role'       => 'sometimes|string|in:admin,student,faculty'  // Optional, but if provided must be one of: admin, student, faculty
            ]);

            // SECURITY CHECK: Prevent users from changing their own role to 'admin'
            // Only admins should be able to assign admin role to other users
            // In production, check: Auth::user()->role === 'admin' && Auth::user()->id !== $id
            // For now, we prevent ANY role change to 'admin' unless done by an admin
            // This prevents students/faculty from elevating their own privileges
            if (isset($validatedData['role']) && $validatedData['role'] === 'admin') {
                // SECURITY: Check if current user is admin (in production, use Auth::user())
                // For this implementation, we'll check if the user being updated is already an admin
                // If not, we prevent the role change to 'admin'
                if ($signup->role !== 'admin') {
                    // User is trying to change their role to admin - REJECT for security
                    // Remove 'role' from validated data to prevent privilege escalation
                    unset($validatedData['role']);
                    // In production, you might want to log this attempt for security monitoring
                }
            }

            // Updates the signup record with the validated data
            // Only fields that were provided in the request will be updated
            // Password will be automatically hashed by the model's setPasswordAttribute() method
            $signup->update($validatedData);

            // Returns success message with the updated signup data
            // HTTP status 200 (OK) is returned by default
            return response()->json([
                'message' => 'Updated successfully!',  // Success message
                'data' => $signup  // The updated signup record
            ]);

        } catch (ValidationException $e) {
            // Catches validation errors (e.g., email already exists, invalid format)
            // Returns HTTP status 422 (Unprocessable Entity)
            return response()->json([
                'message' => 'Validation failed',  // Error message
                'errors' => $e->errors()  // Detailed validation error messages
            ], 422);
        } catch (\Exception $e) {
            // Catches any other unexpected errors
            // Returns HTTP status 500 (Internal Server Error)
            return response()->json([
                'message' => 'Error occurred',  // Generic error message
                'error' => $e->getMessage()  // The actual error message for debugging
            ], 500);
        }
    }

    // DELETE - Delete signup
    // This method handles DELETE requests to remove a signup record from the database
    public function destroy($id)
    {
        try {
            // Finds the signup record with the given ID, throws exception if not found
            $signup = Signup::findOrFail($id);
            
            // Permanently deletes the record from the 'signup' table
            // WARNING: This is a hard delete - the data is permanently removed from the database
            $signup->delete();

            // Returns success message
            // HTTP status 200 (OK) is returned by default
            return response()->json([
                'message' => 'Deleted successfully!'  // Success message
            ]);

        } catch (\Exception $e) {
            // Catches exception if signup with that ID doesn't exist
            // Returns HTTP status 404 (Not Found)
            return response()->json([
                'message' => 'Signup not found'  // Error message indicating record not found
            ], 404);
        }
    }

    // Private helper method - generates a unique admin ID for new users
    // Format: ADM + first 3 letters of first name + first 3 letters of last name + random 3 digits
    // Example: ADMJOHDOE123
    private function generateAdminId($firstName, $lastName)
    {
        // Sets the prefix for all admin IDs to "ADM"
        $prefix = 'ADM';
        
        // substr($firstName, 0, 3) - Gets first 3 characters of first name
        // strtoupper() - Converts to uppercase (e.g., "john" becomes "JOH")
        $firstPart = strtoupper(substr($firstName, 0, 3));
        
        // Gets first 3 characters of last name and converts to uppercase (e.g., "doe" becomes "DOE")
        $lastPart = strtoupper(substr($lastName, 0, 3));
        
        // rand(1, 999) - Generates a random number between 1 and 999
        // str_pad(..., 3, '0', STR_PAD_LEFT) - Pads the number with zeros on the left to make it 3 digits
        // Example: 5 becomes "005", 42 becomes "042", 123 stays "123"
        $randomDigits = str_pad(rand(1, 999), 3, '0', STR_PAD_LEFT);
        
        // Concatenates all parts to create the admin ID (e.g., "ADMJOHDOE123")
        $adminId = $prefix . $firstPart . $lastPart . $randomDigits;
        
        // Ensures the admin_id is unique by checking if it already exists in the database
        // If it exists, generates a new random number and tries again
        // This loop continues until a unique admin_id is found
        while (Signup::where('admin_id', $adminId)->exists()) {
            // Generates a new random 3-digit number
            $randomDigits = str_pad(rand(1, 999), 3, '0', STR_PAD_LEFT);
            // Creates a new admin_id with the new random digits
            $adminId = $prefix . $firstPart . $lastPart . $randomDigits;
        }
        
        // Returns the unique admin_id
        return $adminId;
    }

    // POST - Login using email/password (simple session-less demo)
    // This method handles POST requests for user authentication
    // Note: This is a simplified login - in production, use Laravel Sanctum or Passport for tokens
    public function login(Request $request)
    {
        try {
            // Validates that email and password are provided in the request
            $credentials = $request->validate([
                'email' => 'required|email',  // Must be provided and valid email format
                'password' => 'required|string'  // Must be provided and be a string
            ]);

            // Searches for a user in the database with the provided email
            // ->first() returns the first matching record or null if not found
            $user = Signup::where('email', $credentials['email'])->first();
            
            // Checks if user was found - if not, returns error
            if (!$user) {
                // Returns HTTP status 401 (Unauthorized) - means authentication failed
                return response()->json(['message' => 'Invalid credentials'], 401);
            }

            // Compares the provided password with the hashed password stored in database
            // \Hash::check() - Takes plain password and hashed password, returns true if they match
            // If passwords don't match, returns error
            if (!\Hash::check($credentials['password'], $user->password)) {
                // Returns HTTP status 401 (Unauthorized) - means authentication failed
                return response()->json(['message' => 'Invalid credentials'], 401);
            }

            // If we reach here, login was successful
            // Returns user data (without password) as JSON response
            // Note: In production, you should return a token/session instead of user data
            return response()->json([
                'message' => 'Login successful',  // Success message
                'data' => [  // User data to send to frontend
                    'id' => $user->id,  // User's database ID
                    'admin_id' => $user->admin_id,  // User's admin ID (e.g., ADMJOHDOE123)
                    'first_name' => $user->first_name,  // User's first name
                    'last_name' => $user->last_name,  // User's last name
                    'email' => $user->email,  // User's email
                    'role' => $user->role ?? 'student'  // User's role: 'admin', 'student', or 'faculty' (defaults to 'student' if not set)
                    // Note: Password is NOT included in response for security
                    // Role is included so frontend can determine what features to show/hide
                ]
            ]);
        } catch (ValidationException $e) {
            // Catches validation errors (e.g., email format invalid, missing fields)
            // Returns HTTP status 422 (Unprocessable Entity)
            return response()->json([
                'message' => 'Validation failed',  // Error message
                'errors' => $e->errors()  // Detailed validation error messages
            ], 422);
        } catch (\Exception $e) {
            // Catches any other unexpected errors
            // Returns HTTP status 500 (Internal Server Error)
            return response()->json([
                'message' => 'Error occurred',  // Generic error message
                'error' => $e->getMessage()  // The actual error message for debugging
            ], 500);
        }
    }

    // GET - Dashboard statistics
    // This method handles GET requests to retrieve statistics for the dashboard
    // Returns counts of students, faculties, departments, and breakdowns by department
    public function dashboardStats()
    {
        try {
            // Counts all students where is_archived is false (not archived)
            // where('is_archived', false) - Filters out archived students
            // count() - Returns the total number of matching records
            $studentCount = \App\Models\Student::where('is_archived', false)->count();
            
            // Counts all departments (no filtering needed - departments are never archived)
            // count() - Returns the total number of departments
            $departmentCount = \App\Models\Department::count();
            
            // Counts all faculties where is_archived is false (not archived)
            // where('is_archived', false) - Filters out archived faculties
            // count() - Returns the total number of matching records
            $facultyCount = \App\Models\Faculty::where('is_archived', false)->count(); 
            
            // Groups students by department and counts how many in each department
            // where('is_archived', false) - Excludes archived students
            // selectRaw('department, COUNT(*) as count') - Selects department name and count of students
            // groupBy('department') - Groups results by department name
            // get() - Executes the query and returns collection
            // pluck('count', 'department') - Converts to associative array: ['Department Name' => count]
            // Example: ['Computer Science' => 25, 'Engineering' => 18]
            $studentsByDept = \App\Models\Student::where('is_archived', false)
                ->selectRaw('department, COUNT(*) as count')
                ->groupBy('department')
                ->get()
                ->pluck('count', 'department');

            // Groups faculties by department and counts how many in each department
            // where('is_archived', false) - Excludes archived faculties
            // selectRaw('department, COUNT(*) as count') - Selects department name and count of faculties
            // groupBy('department') - Groups results by department name
            // get() - Executes the query and returns collection
            // pluck('count', 'department') - Converts to associative array: ['Department Name' => count]
            // Example: ['Computer Science' => 5, 'Engineering' => 3]
            $facultiesByDept = \App\Models\Faculty::where('is_archived', false)
                ->selectRaw('department, COUNT(*) as count')
                ->groupBy('department')
                ->get()
                ->pluck('count', 'department');

            // Returns all statistics as JSON response
            // HTTP status 200 (OK) is returned by default
            return response()->json([
                'students' => $studentCount,  // Total count of non-archived students
                'departments' => $departmentCount,  // Total count of departments
                'faculties' => $facultyCount,  // Total count of non-archived faculties
                'students_by_department' => $studentsByDept,  // Object with department names as keys and student counts as values
                'faculties_by_department' => $facultiesByDept  // Object with department names as keys and faculty counts as values
            ]);
        } catch (\Exception $e) {
            // Catches any unexpected errors (database connection issues, etc.)
            // Returns HTTP status 500 (Internal Server Error)
            return response()->json([
                'message' => 'Error occurred',  // Generic error message
                'error' => $e->getMessage()  // The actual error message for debugging
            ], 500);
        }
    }

}