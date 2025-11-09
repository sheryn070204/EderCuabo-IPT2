<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Course extends Model
{
    use HasFactory;

    protected $fillable = ['department_id', 'name', 'is_archived']; //the fillable attributes for the Course model

    public function department() //the relationship between Course and Department
    {
        return $this->belongsTo(Department::class);
    }
}


