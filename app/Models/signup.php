<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Hash;

class Signup extends Model
{
    use HasFactory;

    protected $table = 'signup'; //specifying the table name
    
    protected $fillable = [ // the fillable attributes for the Signup model
        'admin_id',
        'first_name',
        'last_name', 
        'email',
        'password'
    ];

    protected $hidden = [
        'password'
    ];

    // Hash password when saving
    public function setPasswordAttribute($password)
    {
        $this->attributes['password'] = Hash::make($password);
    }
}
