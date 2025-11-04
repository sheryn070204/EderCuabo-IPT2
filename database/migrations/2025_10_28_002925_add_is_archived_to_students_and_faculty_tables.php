<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddIsArchivedToStudentsAndFacultyTables extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('students', function (Blueprint $table) { //this adds is_archived column to students table
            $table->boolean('is_archived')->default(false)->after('phone');
        });

        Schema::table('faculty', function (Blueprint $table) {
            $table->boolean('is_archived')->default(false)->after('phone');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn('is_archived');
        });

        Schema::table('faculty', function (Blueprint $table) {
            $table->dropColumn('is_archived');
        });
    }
}
