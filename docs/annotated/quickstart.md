# Developer Quickstart & Gotchas

A concise set of steps to get the project running locally and notes on common pitfalls.

## Requirements
- PHP 7.4+ (check `composer.json` platform requirements)
- Composer
- Node.js (16+ recommended for modern tooling)
- MySQL or compatible DB (configured in `.env`)

## Setup (PowerShell commands)
1. Clone & install composer deps:
   ```powershell
   composer install
   php artisan key:generate
   ```
2. Configure `.env`:
   - Copy `.env.example` to `.env`, set `DB_*` variables and `APP_URL` (e.g., `http://localhost:8000`).
3. Install JS deps & build:
   ```powershell
   npm install
   npm run dev
   ```
4. Run migrations and seed (if seeders exist):
   ```powershell
   php artisan migrate
   php artisan db:seed --class=DatabaseSeeder
   ```
   - If you have the `add_admin_id` and `populate_admin_id` migrations, run `migrate` normally — they are ordered by timestamps. For production, ensure you have DB backups before running data population steps.
5. Start server:
   ```powershell
   php artisan serve --host=127.0.0.1 --port=8000
   ```
6. Open `http://127.0.0.1:8000` — React SPA is served via Blade view.

## Common gotchas & fixes
- Singular table names: `signup`, `faculty` are singular in migrations; the models set `$table` explicitly. If generating new models, remember the custom table names.
- Admin ID duplication:
  - Admin ID generation is implemented twice (controller and data migration). If you change the algorithm, update both locations or centralize.
- Frontend absolute URLs:
  - Replace absolute API URLs with relative (`/api/...`) or configure base URL in environment to avoid requests failing in production.
- Reports (CSV/PDF):
  - When PDFs render incorrectly, check CSS and font availability; DomPDF differs from browser rendering.
- Auth:
  - Frontend uses `localStorage.currentUser`. This is not a secure server-side authorization. Protect sensitive API routes on the server (middleware).
- Migrations using models:
  - Data migrations that use models are fragile if model logic changes. Consider using raw DB operations for migrations.

## Testing
- Unit/Feature tests with PHPUnit exist in `tests/`. Run:
  ```powershell
  ./vendor/bin/phpunit
  ```
- Add tests for:
  - Model mutators (password hashing).
  - Controller endpoints (CRUD + archive/restore).
  - Report endpoints (CSV/PDF responses).
