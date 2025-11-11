<!doctype html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 12px; }
        h2 { margin: 0 0 10px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #000; padding: 6px; text-align: left; }
        th { background: #f1f1f1; }
    </style>
    <title>Students Report</title>
    </head>
<body>
    <h2>Students Report</h2>
    <table>
        <thead>
            <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Date of Birth</th>
                <th>Home Address</th>
                <th>Guardian Name</th>
                <th>Phone</th>
                <th>Gender</th>
                <th>Course</th>
                <th>Department</th>
                <th>Academic Year</th>
            </tr>
        </thead>
        <tbody>
        @foreach($rows as $s)
            <tr>
                <td>{{ $s->student_id }}</td>
                <td>{{ $s->name }}</td>
                <td>{{ $s->email }}</td>
                <td>{{ $s->date_of_birth ? \Carbon\Carbon::parse($s->date_of_birth)->format('F d, Y') : '' }}</td>
                <td>{{ $s->home_address }}</td>
                <td>{{ $s->guardian_name }}</td>
                <td>{{ $s->phone }}</td>
                <td>{{ $s->gender }}</td>
                <td>{{ $s->course }}</td>
                <td>{{ $s->department }}</td>
                <td>{{ $s->academic_year }}</td>
            </tr>
        @endforeach
        </tbody>
    </table>
</body>
</html>


