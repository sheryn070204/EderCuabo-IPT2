<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\Faculty;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf as DomPDF;

class ReportController extends Controller //the ReportController handles generating reports for students and faculties
{
    public function students(Request $request) //this generates student reports
    {
        $format = $request->query('format', 'json'); //getting the desired format from query parameters
        $includeArchived = $request->boolean('include_archived', false); //checking if archived records should be included
        $course = $request->query('course'); //getting the course filter from query parameters

        $query = Student::query(); //starting a new query on the Student model
        if (!$includeArchived) { //excluding archived records unless specified
            $query->where('is_archived', false); //only include non-archived records
        }
        if ($course) { //applying course filter if provided
            $query->where('course', $course); //filtering by course
        }
        $students = $query->orderBy('id', 'desc')->get([ //selecting specific fields
            'student_id', 'name', 'email', 'phone', 'gender', 'date_of_birth', 'course', 'department', 'home_address' //fields to include in the report
        ]);

        if ($format === 'csv') { //generating CSV report
            $headers = [ //setting headers for CSV download
                'Content-Type' => 'text/csv', //specifying content type
                'Content-Disposition' => 'attachment; filename="students_report.csv"', //specifying file name
            ];

            return response()->stream(function () use ($students) { //streaming the CSV content
                $handle = fopen('php://output', 'w'); //opening output stream
                // Header row
                fputcsv($handle, ['Student ID', 'Name', 'Email', 'Date of Birth', 'Home Address', 'Phone', 'Gender', 'Course', 'Department']);
                foreach ($students as $s) {
                    fputcsv($handle, [
                        $s->student_id,
                        $s->name,
                        $s->email,
                        $s->date_of_birth,
                        $s->home_address,
                        $s->phone,
                        $s->gender,
                        $s->course,
                        $s->department,
                    ]);
                }
                fclose($handle);
            }, 200, $headers);
        }

        if ($format === 'pdf') { //generating PDF report
            $html = view('reports.students_pdf', ['rows' => $students])->render(); //rendering the PDF view with student data
            return DomPDF::loadHTML($html)->setPaper('a4', 'landscape')->download('students_report.pdf'); //downloading the generated PDF in landscape orientation
        }

        return response()->json($students); //  returning JSON response by default
    }

    public function faculties(Request $request) //this generates faculty reports
    {
        $format = $request->query('format', 'json'); //getting the desired format from query parameters
        $includeArchived = $request->boolean('include_archived', false); //checking if archived records should be included
        $department = $request->query('department'); // getting the department filter from query parameters

        $query = Faculty::query(); //starting a new query on the Faculty model
        if (!$includeArchived) { //excluding archived records unless specified
            $query->where('is_archived', false); //only include non-archived records
        }
        if ($department) { //   applying department filter if provided
            $query->where('department', $department); //filtering by department
        }
        $faculties = $query->orderBy('id', 'desc')->get([ //selecting specific fields
            'faculty_id', 'name', 'email', 'phone', 'gender', 'date_of_birth', 'department', 'home_address' //fields to include in the report
        ]);

        if ($format === 'csv') { //generating CSV report
            $headers = [
                'Content-Type' => 'text/csv', //specifying content type
                'Content-Disposition' => 'attachment; filename="faculties_report.csv"', //specifying file name
            ];

            return response()->stream(function () use ($faculties) { //streaming the CSV content
                $handle = fopen('php://output', 'w'); //opening output stream
                // Header row
                fputcsv($handle, ['Faculty ID', 'Name', 'Email', 'Date of Birth', 'Home Address', 'Phone', 'Gender', 'Department']);
                foreach ($faculties as $f) {
                    fputcsv($handle, [
                        $f->faculty_id,
                        $f->name,
                        $f->email,
                        $f->date_of_birth,
                        $f->home_address,
                        $f->phone,
                        $f->gender,
                        $f->department,
                    ]);
                }
                fclose($handle);
            }, 200, $headers);
        }

        if ($format === 'pdf') { //generating PDF report
            $html = view('reports.faculties_pdf', ['rows' => $faculties])->render(); //rendering the PDF view with faculty data
            return DomPDF::loadHTML($html)->setPaper('a4', 'landscape')->download('faculties_report.pdf'); //downloading the generated PDF in landscape orientation
        }

        return response()->json($faculties);
    }
}


