<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\Faculty;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf as DomPDF;
use Carbon\Carbon;

class ReportController extends Controller // the ReportController handles generating reports for students and faculties
{
	/**
	 * Generate Students report in JSON, CSV or PDF.
	 * Accepts filters via query string and supports archived toggle.
	 */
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
			'student_id', 'name', 'email', 'phone', 'gender', 'date_of_birth', 'course', 'department', 'home_address', 'academic_year', 'guardian_name'
		]);

		if ($format === 'csv') {
			$headers = [
				'Content-Type' => 'text/csv',
				'Content-Disposition' => 'attachment; filename="students_report.csv"',
			];

			return response()->stream(function () use ($students) {
				$handle = fopen('php://output', 'w');
				// Header row
				fputcsv($handle, ['Student ID', 'Name', 'Email', 'Date of Birth', 'Home Address', 'Guardian Name', 'Phone', 'Gender', 'Course', 'Department', 'Academic Year']);
				foreach ($students as $s) {
					$dob = $s->date_of_birth ? Carbon::parse($s->date_of_birth)->format('F d, Y') : '';
					fputcsv($handle, [
						$s->student_id,
						$s->name,
						$s->email,
						$dob,
						$s->home_address,
						$s->guardian_name,
						$s->phone,
						$s->gender,
						$s->course,
						$s->department,
						$s->academic_year,
					]);
				}
				fclose($handle);
			}, 200, $headers);
		}

		if ($format === 'pdf') {
			$html = view('reports.students_pdf', ['rows' => $students])->render();
			return DomPDF::loadHTML($html)->setPaper('a4', 'landscape')->download('students_report.pdf');
		}

		return response()->json($students);
	}

	/**
	 * Generate Faculties report in JSON, CSV or PDF.
	 * Accepts filters via query string and supports archived toggle.
	 */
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
			'faculty_id', 'name', 'email', 'phone', 'gender', 'date_of_birth', 'department', 'home_address'
		]);

		if ($format === 'csv') {
			$headers = [
				'Content-Type' => 'text/csv',
				'Content-Disposition' => 'attachment; filename="faculties_report.csv"',
			];

			return response()->stream(function () use ($faculties) {
				$handle = fopen('php://output', 'w');
				// Header row
				fputcsv($handle, ['Faculty ID', 'Name', 'Email', 'Date of Birth', 'Home Address', 'Phone', 'Gender', 'Department']);
				foreach ($faculties as $f) {
					$dob = $f->date_of_birth ? Carbon::parse($f->date_of_birth)->format('F d, Y') : '';
					fputcsv($handle, [
						$f->faculty_id,
						$f->name,
						$f->email,
						$dob,
						$f->home_address,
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
			return DomPDF::loadHTML($html)->setPaper('a4', 'landscape')->download('faculties_report.pdf');
		}

		return response()->json($faculties);
	}
}


