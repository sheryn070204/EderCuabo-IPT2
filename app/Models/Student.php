<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Student extends Model // the Student model
{
    use HasFactory;

    protected $fillable = [ // the fillable attributes for the Student model
        'student_id',
        'name',
        'email',
        'course',
        'department',
        'gender',
        'date_of_birth',
        'home_address',
        'phone',
        'academic_year',
        'guardian_name',
        'is_archived',
    ];

    protected $casts = [
        'date_of_birth' => 'date',
        'is_archived' => 'boolean',
    ];
}


