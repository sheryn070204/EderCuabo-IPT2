# Routes — Annotated Overview

This document explains route definitions and SPA routing behavior.

## `routes/web.php`
- SPA catch-all:
  - There is a route that returns `view('welcome')` for most non-`/api/*` paths. This enables React Router to handle client-side routing.
  - Implementation note: the route typically excludes `api/*` to allow API endpoints to be served by Laravel's `routes/api.php`.
- Implication:
  - Place server-side pages or non-SPA endpoints above the SPA catch-all, otherwise they will be shadowed.
  - Ensure the SPA entrypoint (welcome view) includes the compiled JS via `mix('js/app.js')`.

## `routes/api.php`
- Expected to contain API endpoints consumed by the React app (Controllers used: SignupController, FacultyController, StudentController, ReportController etc.).
- Authentication:
  - If using token/session auth, ensure middleware for relevant routes is configured (`auth:sanctum` if using Sanctum). The frontend currently relies on `localStorage.currentUser` and client-side guarding; consider protecting API endpoints server-side as well.

## Recommendations
- Use route names for front-end consumption if you ever need to generate URLs from Laravel.
- Keep API-specific routes under `routes/api.php` and prefix or group them with appropriate middleware (throttle, auth).
