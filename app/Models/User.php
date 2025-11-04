<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Hash;

class User extends Model
{
    use HasFactory;

    protected $table = 'users'; //specifying the table name
    
    protected $fillable = [ // the fillable attributes for the User model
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
