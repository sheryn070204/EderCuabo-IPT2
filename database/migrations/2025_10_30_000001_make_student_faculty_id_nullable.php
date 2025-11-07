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

class MakeStudentFacultyIdNullable extends Migration
// Defines the migration class that makes student_id and faculty_id nullable
// This allows students/faculty to enroll without an ID - admin will assign it later
{
    /**
     * Run the migrations.
     * This method is called when running 'php artisan migrate'
     * It makes student_id and faculty_id nullable in their respective tables
     *
     * @return void
     */
    public function up()
    {
        // Modifies the 'students' table to make student_id nullable
        // Uses raw SQL to avoid Doctrine DBAL compatibility issues
        // This allows students to enroll without an ID - admin will assign it later
        // The unique constraint already exists and will remain (allows multiple NULL values, but non-NULL must be unique)
        \DB::statement('ALTER TABLE students MODIFY student_id VARCHAR(50) NULL');

        // Modifies the 'faculty' table to make faculty_id nullable
        // Uses raw SQL to avoid Doctrine DBAL compatibility issues
        // This allows faculty to enroll without an ID - admin will assign it later
        // The unique constraint already exists and will remain (allows multiple NULL values, but non-NULL must be unique)
        \DB::statement('ALTER TABLE faculty MODIFY faculty_id VARCHAR(50) NULL');
    }

    /**
     * Reverse the migrations.
     * This method is called when running 'php artisan migrate:rollback'
     * It makes student_id and faculty_id required again (not nullable)
     *
     * @return void
     */
    public function down()
    {
        // Modifies the 'students' table to make student_id required again
        // Uses raw SQL to avoid Doctrine DBAL compatibility issues
        \DB::statement('ALTER TABLE students MODIFY student_id VARCHAR(50) NOT NULL');

        // Modifies the 'faculty' table to make faculty_id required again
        // Uses raw SQL to avoid Doctrine DBAL compatibility issues
        \DB::statement('ALTER TABLE faculty MODIFY faculty_id VARCHAR(50) NOT NULL');
    }
}

