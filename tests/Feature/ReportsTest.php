<?php

namespace Tests\Feature;

use App\Models\Student;
use App\Models\Faculty;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReportsTest extends TestCase
{
    use RefreshDatabase;

    public function test_students_report_json_filters_by_course()
    {
        Student::create([
            'student_id' => 'S-1', 'name' => 'Alice', 'email' => 'a@example.com', 'phone' => '1',
            'gender' => 'Female', 'home_address' => 'A', 'course' => 'BSIT', 'department' => 'IT', 'is_archived' => false,
        ]);
        Student::create([
            'student_id' => 'S-2', 'name' => 'Bob', 'email' => 'b@example.com', 'phone' => '2',
            'gender' => 'Male', 'home_address' => 'B', 'course' => 'BSED', 'department' => 'EDUC', 'is_archived' => false,
        ]);

        $res = $this->getJson('/api/reports/students?course=BSIT&format=json');
        $res->assertOk();
        $data = $res->json();
        $this->assertCount(1, $data);
        $this->assertEquals('BSIT', $data[0]['course']);
    }

    public function test_students_report_csv_headers()
    {
        Student::create([
            'student_id' => 'S-3', 'name' => 'Carl', 'email' => 'c@example.com', 'phone' => '3',
            'gender' => 'Male', 'home_address' => 'C', 'course' => 'BSIT', 'department' => 'IT', 'is_archived' => false,
        ]);

        $res = $this->get('/api/reports/students?format=csv');
        $res->assertOk();
        $res->assertHeader('Content-Type', 'text/csv');
        $res->assertHeader('Content-Disposition');
        $this->assertStringContainsString('students_report.csv', $res->headers->get('Content-Disposition'));
        $this->assertStringContainsString('Student ID,Name,Email,Phone,Gender,Course,Department', $res->getContent());
    }

    public function test_faculties_report_json_filters_by_department()
    {
        Faculty::create([
            'faculty_id' => 'F-1', 'name' => 'Dane', 'email' => 'd@example.com', 'phone' => '4',
            'gender' => 'Male', 'home_address' => 'D', 'department' => 'IT', 'is_archived' => false,
        ]);
        Faculty::create([
            'faculty_id' => 'F-2', 'name' => 'Ella', 'email' => 'e@example.com', 'phone' => '5',
            'gender' => 'Female', 'home_address' => 'E', 'department' => 'EDUC', 'is_archived' => false,
        ]);

        $res = $this->getJson('/api/reports/faculties?department=IT&format=json');
        $res->assertOk();
        $data = $res->json();
        $this->assertCount(1, $data);
        $this->assertEquals('IT', $data[0]['department']);
    }

    public function test_faculties_report_csv_headers()
    {
        Faculty::create([
            'faculty_id' => 'F-3', 'name' => 'Finn', 'email' => 'f@example.com', 'phone' => '6',
            'gender' => 'Male', 'home_address' => 'F', 'department' => 'IT', 'is_archived' => false,
        ]);

        $res = $this->get('/api/reports/faculties?format=csv');
        $res->assertOk();
        $res->assertHeader('Content-Type', 'text/csv');
        $res->assertHeader('Content-Disposition');
        $this->assertStringContainsString('faculties_report.csv', $res->headers->get('Content-Disposition'));
        $this->assertStringContainsString('Faculty ID,Name,Email,Phone,Gender,Department', $res->getContent());
    }
}


