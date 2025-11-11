<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) { //this craetes the students table
            $table->id();
            $table->string('student_id')->unique();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('course');
            $table->string('department');
            $table->string('gender');
            $table->string('home_address');
            $table->string('phone')->nullable();
            $table->string('academic_year', 20); // e.g. "2024-2025"
            $table->string('guardian_name')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};


