<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Test</title>
</head>
<body>
    <div id="root">Loading...</div>
    <script src="{{ mix('js/app.js') }}"></script>
</body>
</html>