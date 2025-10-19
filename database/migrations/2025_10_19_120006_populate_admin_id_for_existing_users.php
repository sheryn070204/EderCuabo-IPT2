<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\Signup;

class PopulateAdminIdForExistingUsers extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        // Get all users without admin_id
        $users = Signup::whereNull('admin_id')->get();
        
        foreach ($users as $user) {
            $adminId = $this->generateAdminId($user->first_name, $user->last_name);
            $user->update(['admin_id' => $adminId]);
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        // Set admin_id to null for all users
        Signup::whereNotNull('admin_id')->update(['admin_id' => null]);
    }

    private function generateAdminId($firstName, $lastName)
    {
        // Generate admin ID format: ADM + first 3 letters of first name + first 3 letters of last name + random 3 digits
        $prefix = 'ADM';
        $firstPart = strtoupper(substr($firstName, 0, 3));
        $lastPart = strtoupper(substr($lastName, 0, 3));
        $randomDigits = str_pad(rand(1, 999), 3, '0', STR_PAD_LEFT);
        
        $adminId = $prefix . $firstPart . $lastPart . $randomDigits;
        
        // Ensure uniqueness
        while (Signup::where('admin_id', $adminId)->exists()) {
            $randomDigits = str_pad(rand(1, 999), 3, '0', STR_PAD_LEFT);
            $adminId = $prefix . $firstPart . $lastPart . $randomDigits;
        }
        
        return $adminId;
    }
}
