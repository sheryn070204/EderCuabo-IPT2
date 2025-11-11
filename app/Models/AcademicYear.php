<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AcademicYear extends Model // academic year lookup values
{
    use HasFactory;

    protected $fillable = [
        'name',        // e.g., "2024-2025"
        'is_archived', // soft archive flag
    ];

    protected $casts = [
        'is_archived' => 'boolean',
    ];
}


