<!--HTML SKELETON-->

<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Cuabo-Eder</title>
    <link rel="stylesheet" href="{{ mix('css/app.css') }}">
    <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">
    <meta http-equiv="Pragma" content="no-cache">
    <meta http-equiv="Expires" content="0">
</head>
<body>
    <div id="app">Loading...</div> <!-- React mount point, Reach will put all the ReacT app/components inside this empty box-->
    <script src="{{ mix('js/app.js') }}?v={{ time() }}"></script> <!--points to the compiled JavaScript file (Laravel Mix compiles resources/js/app.js into public/js/app.js). Cache-busting with timestamp-->
</body>
</html>