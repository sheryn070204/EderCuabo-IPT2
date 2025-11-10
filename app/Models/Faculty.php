<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Faculty extends Model
{
    use HasFactory;

    protected $table = 'faculty'; //specifying the table name

    protected $fillable = [ // the fillable attributes for the Faculty model
        'faculty_id',
        'name',
        'email',
        'department',
        'gender',
        'date_of_birth',
        'home_address',
        'phone',
        'is_archived',
    ];
}
