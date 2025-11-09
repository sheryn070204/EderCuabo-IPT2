<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddIsArchivedToDepartmentsAndCoursesTables extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('departments', function (Blueprint $table) {
            $table->boolean('is_archived')->default(false)->after('name');
        });

        Schema::table('courses', function (Blueprint $table) {
            $table->boolean('is_archived')->default(false)->after('name');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('departments', function (Blueprint $table) {
            $table->dropColumn('is_archived');
        });

        Schema::table('courses', function (Blueprint $table) {
            $table->dropColumn('is_archived');
        });
    }
}
