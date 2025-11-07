<?php
// PHP opening tag - tells the server this is a PHP file

namespace App\Models;
// Declares this class belongs to the App\Models namespace
// This organizes the code and prevents naming conflicts with other classes

use Illuminate\Database\Eloquent\Factories\HasFactory;
// Imports HasFactory trait - allows us to create model factories for testing
// Factories help generate fake data for testing purposes

use Illuminate\Database\Eloquent\Model;
// Imports Laravel's base Model class
// All Eloquent models must extend this class to interact with the database

use Illuminate\Support\Facades\Hash;
// Imports the Hash facade to hash passwords securely
// Hash::make() converts plain text passwords to encrypted hashes

class Signup extends Model
// Defines the Signup model class that represents the 'signup' database table
// This model handles all database operations for user accounts (admin, student, faculty)
{
    use HasFactory;
    // Uses the HasFactory trait - enables model factories for testing

    protected $table = 'signup';
    // Specifies the database table name as 'signup'
    // By default, Laravel would look for 'signups' (plural), but our table is 'signup' (singular)
    
    protected $fillable = [
    // Defines which fields can be mass-assigned (filled in bulk)
    // Security: Only these fields can be set using create() or update() methods
    // Fields NOT in this list are protected from mass assignment attacks
        'admin_id',      // User's unique admin ID (e.g., ADMJOHDOE123)
        'first_name',    // User's first name
        'last_name',     // User's last name
        'email',         // User's email address (used for login)
        'password',      // User's password (will be hashed automatically)
        'role'           // User's role: 'admin', 'student', or 'faculty'
        // SECURITY NOTE: Role can be set here, but we validate it in the controller
        // Only admins can set role to 'admin' - see SignupController for validation
    ];

    protected $hidden = [
    // Defines which fields should NOT be included when converting model to JSON/array
    // These fields are hidden for security reasons
        'password'  // Password is hidden - never sent to frontend for security
    ];

    // Hash password when saving
    // This method automatically runs whenever a password is set
    // It converts plain text passwords to secure hashes before storing in database
    public function setPasswordAttribute($password)
    {
        // Hash::make() - Converts plain text password to encrypted hash
        // Example: "mypassword123" becomes "$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi"
        // This hash cannot be reversed - passwords are secure even if database is compromised
        $this->attributes['password'] = Hash::make($password);
    }
}
