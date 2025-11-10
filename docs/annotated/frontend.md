# Frontend — Annotated Overview

This document covers the React frontend in `resources/js`, build setup, and runtime behavior.

## Entry points & bundling
- Entry: `resources/js/app.js` initializes the app and mounts React into `<div id="app">` in `resources/views/welcome.blade.php`.
- Bundler: `webpack.mix.js` configured with Laravel Mix to compile React and SASS. Typical scripts:
  - `npm run dev` — compile for development.
  - `npm run watch` — watch files and rebuild.
  - `npm run production` — production build (minified).
- Dev note: ensure you run `npm install` to install JS deps.

## Router & ProtectedRoute
- `Routers.js` defines public and protected routes.
- `ProtectedRoute.js` reads `localStorage.currentUser` and validates its structure (expects `id`, `email`, `first_name` or `admin_id`).
- Gotcha:
  - The frontend relies solely on `localStorage` for auth gating; it's client-side only. API endpoints should be secured server-side as well.

## API calls
- Calls to API endpoints typically use `fetch` or `axios`.
- Some components use absolute URLs (e.g., `http://localhost:8000/api/...`) — change these to relative (`/api/...`) to support different environments (dev, staging, production).
- Reports:
  - `Reports.js` calls endpoints like `/api/reports/students?format=csv` to trigger downloads.
  - For CSV, the frontend opens the endpoint in a new tab or downloads the response; for PDF the same pattern applies.

## Components to note
- `Login.js` / `Signup.js` — handle authentication flow; on success, store `currentUser` in `localStorage`.
- `Faculty.js`, `Student.js` — typical table/list views with forms for create/update.
- `UserForm.js` — watch for absolute API URL usage inside forms (adjust to relative).
- `SystemSettings.js`, `ProfileSettings.js` — settings related components.

## Build & run (PowerShell)
- Install dependencies:
  - npm:
    ```powershell
    npm install
    npm run dev
    ```
  - PHP:
    ```powershell
    composer install
    php artisan key:generate
    php artisan migrate
    php artisan serve
    ```
- In dev, use `npm run watch` to auto-rebuild assets when editing.

## Recommendations
- Centralize API base URL in a helper or environment variable and use `axios` instance with baseURL.
- Add client-side tests (Jest + React Testing Library) for critical components (ProtectedRoute and Reports).
- Use relative API routes to avoid CORS/host mismatch issues in different environments.
