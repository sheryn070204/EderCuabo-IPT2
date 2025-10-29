<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\Faculty;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf as DomPDF;

class ReportController extends Controller
{
    public function students(Request $request)
    {
        $format = $request->query('format', 'json');
        $includeArchived = $request->boolean('include_archived', false);
        $course = $request->query('course');

        $query = Student::query();
        if (!$includeArchived) {
            $query->where('is_archived', false);
        }
        if ($course) {
            $query->where('course', $course);
        }
        $students = $query->orderBy('id', 'desc')->get([
            'student_id', 'name', 'email', 'phone', 'gender', 'date_of_birth', 'course', 'department'
        ]);

        if ($format === 'csv') {
            $headers = [
                'Content-Type' => 'text/csv',
                'Content-Disposition' => 'attachment; filename="students_report.csv"',
            ];

            return response()->stream(function () use ($students) {
                $handle = fopen('php://output', 'w');
                // Header row
                fputcsv($handle, ['Student ID', 'Name', 'Email', 'Phone', 'Gender', 'Course', 'Department']);
                foreach ($students as $s) {
                    fputcsv($handle, [
                        $s->student_id,
                        $s->name,
                        $s->email,
                        $s->phone,
                        $s->gender,
                        $s->course,
                        $s->department,
                    ]);
                }
                fclose($handle);
            }, 200, $headers);
        }

        if ($format === 'pdf') {
            $html = view('reports.students_pdf', ['rows' => $students])->render();
            return DomPDF::loadHTML($html)->download('students_report.pdf');
        }

        return response()->json($students);
    }

    public function faculties(Request $request)
    {
        $format = $request->query('format', 'json');
        $includeArchived = $request->boolean('include_archived', false);
        $department = $request->query('department');

        $query = Faculty::query();
        if (!$includeArchived) {
            $query->where('is_archived', false);
        }
        if ($department) {
            $query->where('department', $department);
        }
        $faculties = $query->orderBy('id', 'desc')->get([
            'faculty_id', 'name', 'email', 'phone', 'gender', 'department'
        ]);

        if ($format === 'csv') {
            $headers = [
                'Content-Type' => 'text/csv',
                'Content-Disposition' => 'attachment; filename="faculties_report.csv"',
            ];

            return response()->stream(function () use ($faculties) {
                $handle = fopen('php://output', 'w');
                // Header row
                fputcsv($handle, ['Faculty ID', 'Name', 'Email', 'Phone', 'Gender', 'Department']);
                foreach ($faculties as $f) {
                    fputcsv($handle, [
                        $f->faculty_id,
                        $f->name,
                        $f->email,
                        $f->phone,
                        $f->gender,
                        $f->department,
                    ]);
                }
                fclose($handle);
            }, 200, $headers);
        }

        if ($format === 'pdf') {
            $html = view('reports.faculties_pdf', ['rows' => $faculties])->render();
            return DomPDF::loadHTML($html)->download('faculties_report.pdf');
        }

        return response()->json($faculties);
    }
}


