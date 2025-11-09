<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Department extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'is_archived']; //the fillable attribute for the Department model

    public function courses() //the relationship between Department and Course
    {
        return $this->hasMany(Course::class);
    }
}


