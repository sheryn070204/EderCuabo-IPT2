# Controllers — Annotated Overview

This document summarizes the key controllers in `app/Http/Controllers` and highlights important logic, gotchas, and suggestions.

## General notes (applies to many controllers)
- Responses: Controllers generally return JSON with 201 on successful creation/update, 422 on validation errors, and 500 for server errors.
- Validation: Use `$request->validate([...])` inline; consider moving complex rules into FormRequest classes for readability and reuse.
- Error handling: Many methods use try/catch; ensure caught exceptions are logged for debugging.

## SignupController.php
- Purpose: Handles signup creation, login, admin ID generation, and dashboard stats.
- Key functions:
  - `store()` — validates incoming data, creates `Signup` model rows. Sets `admin_id` via `generateAdminId()` for certain user types.
  - `login()` — authenticates using email + password; returns user JSON and likely sets session or token on client (frontend reads returned payload).
  - `dashboardStats()` — aggregates counts per model (students, faculty, etc.) for dashboard tiles.
  - `generateAdminId()` — deterministic pattern: prefix `ADM` + substrings + random digits. The same logic appears in a migration that populates `admin_id` for existing rows.
- Gotchas:
  - Admin ID logic is duplicated in a migration and controller; keep them in sync or centralize generation into a helper/service to avoid divergence.
  - `signup` table is singular — the model sets `$table = 'signup'`. Watch for Eloquent default pluralization assumptions.

## FacultyController.php
- Purpose: CRUD for faculty records and soft-archive mechanics.
- Key functions:
  - `index()` — supports listing with filters and includes `is_archived` flag handling.
  - `store()`/`update()`/`destroy()` — standard CRUD with validation.
  - `restore()` — flips `is_archived` to false.
- Gotchas:
  - Soft-archive implemented via boolean `is_archived` rather than Laravel SoftDeletes. Consider switching to SoftDeletes if you want automatic querying and timestamped deletions.
  - Watch uniqueness constraints (DB and app-level) when creating/updating.

## StudentController.php
- Purpose: Student entity CRUD and archive/restore similar to Faculty.
- Key tips:
  - Ensure relationships (e.g., student -> department/course) are eager-loaded where needed with `with()` to avoid N+1 queries in tables.

## DepartmentCourseController.php (or separate Dept/Course controllers)
- Purpose: Departments and courses management; endpoints used by frontend select lists.
- Notes:
  - Endpoints are used by Reports components to fetch department/course lists; ensure they return concise payloads (id, name) for low-bandwidth.

## ReportController.php
- Purpose: Provides CSV/PDF exports and summary reports.
- Key functions:
  - `students()` and `faculties()` — accept `format` query param:
    - `format=csv` -> stream CSV with `fputcsv`.
    - `format=pdf` -> render a Blade view and generate a PDF via DomPDF.
- Gotchas:
  - Streaming CSV uses PHP output buffers; ensure proper headers (Content-Type, Content-Disposition) for cross-browser downloads.
  - PDF generation relies on view templates under `resources/views/reports/*_pdf.blade.php`. Ensure styles and fonts are available for PDF rendering.

## UserController.php
- Purpose: User profile management, update, and possibly password handling.
- Notes:
  - Passwords should be hashed (model mutator present on Signup/User models). Validate password strength server-side.

## Controller conventions & suggestions
- Move repeated logic (admin ID generation, CSV streaming) into small services or helpers for reuse and testability.
- Add FormRequest classes for complex validation; it also centralizes authorization rules.
- Add docblocks for each public method indicating inputs, outputs, and expected error responses.
