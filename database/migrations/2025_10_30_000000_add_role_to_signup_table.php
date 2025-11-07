<?php
// PHP opening tag - tells the server this is a PHP file

use Illuminate\Database\Migrations\Migration;
// Imports the Migration base class from Laravel
// All migration files must extend this class

use Illuminate\Database\Schema\Blueprint;
// Imports the Blueprint class used to define table structure
// Blueprint provides methods like string(), integer(), etc. to define columns

use Illuminate\Support\Facades\Schema;
// Imports the Schema facade to interact with database schema
// Used to create, modify, or drop database tables

class AddRoleToSignupTable extends Migration
// Defines the migration class that adds a 'role' column to the 'signup' table
// This migration will allow us to distinguish between admin, student, and faculty users
{
    /**
     * Run the migrations.
     * This method is called when running 'php artisan migrate'
     * It adds the 'role' column to the signup table
     *
     * @return void
     */
    public function up()
    {
        // Schema::table() - Modifies an existing table (signup)
        // The closure receives a Blueprint object to define the changes
        Schema::table('signup', function (Blueprint $table) {
            // Adds a 'role' column to the signup table
            // ->string('role', 20) - Creates a string column with max 20 characters
            // ->default('student') - Sets default value to 'student' for security (prevents admin by default)
            // ->after('admin_id') - Places the column after the 'admin_id' column in the table
            // Possible values: 'admin', 'student', 'faculty'
            $table->string('role', 20)->default('student')->after('admin_id');
        });
    }

    /**
     * Reverse the migrations.
     * This method is called when running 'php artisan migrate:rollback'
     * It removes the 'role' column from the signup table
     *
     * @return void
     */
    public function down()
    {
        // Schema::table() - Modifies an existing table (signup)
        Schema::table('signup', function (Blueprint $table) {
            // dropColumn('role') - Removes the 'role' column from the table
            // This undoes the changes made in the up() method
            $table->dropColumn('role');
        });
    }
}

