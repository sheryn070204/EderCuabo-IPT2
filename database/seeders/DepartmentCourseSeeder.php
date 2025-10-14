<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\Department;
use Illuminate\Database\Seeder;

class DepartmentCourseSeeder extends Seeder
{
    public function run(): void
    {
        $data = [
            'Accountancy Department' => [
                'Bachelor of Science in Accountancy',
                'Bachelor of Science in Accounting Information System',
            ],
            'Business Administration Department' => [
                'Bachelor of Science in Business Administration major in Marketing Management',
                'Bachelor of Science in Business Administration major in Financial Management',
            ],
            'Computer Studies Department' => [
                'Bachelor of Science in Information Technology',
                'Bachelor of Science in Computer Science',
            ],
            'Nursing Department' => [
                'Bachelor of Science in Nursing',
            ],
        ];

        foreach ($data as $depName => $courses) {
            $dep = Department::firstOrCreate(['name' => $depName]);
            foreach ($courses as $courseName) {
                Course::firstOrCreate(['department_id' => $dep->id, 'name' => $courseName]);
            }
        }
    }
}


