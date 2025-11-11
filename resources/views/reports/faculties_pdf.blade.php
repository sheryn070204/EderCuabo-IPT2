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
    <title>Faculty Report</title>
    </head>
<body>
    <h2>Faculty Report</h2>
    <table>
        <thead>
            <tr>
                <th>Faculty ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Date of Birth</th>
                <th>Home Address</th>
                <th>Phone</th>
                <th>Gender</th>
                <th>Department</th>
            </tr>
        </thead>
        <tbody>
        @foreach($rows as $f)
            <tr>
                <td>{{ $f->faculty_id }}</td>
                <td>{{ $f->name }}</td>
                <td>{{ $f->email }}</td>
                <td>{{ $f->date_of_birth ? \Carbon\Carbon::parse($f->date_of_birth)->format('F d, Y') : '' }}</td>
                <td>{{ $f->home_address }}</td>
                <td>{{ $f->phone }}</td>
                <td>{{ $f->gender }}</td>
                <td>{{ $f->department }}</td>
            </tr>
        @endforeach
        </tbody>
    </table>
</body>
</html>


