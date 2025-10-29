<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Student extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'name',
        'email',
        'course',
        'department',
        'gender',
        'date_of_birth',
        'home_address',
        'phone',
        'is_archived',
    ];

    protected $casts = [
        'date_of_birth' => 'date',
        'is_archived' => 'boolean',
    ];
}


