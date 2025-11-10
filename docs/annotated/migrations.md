# Migrations — Annotated Overview

This document lists & annotates the database migrations in `database/migrations` and highlights ordering and data-migration concerns.

## Key migration files (examples found)
- `2014_10_12_000000_create_users_table.php` — default Laravel users table.
- `2025_09_13_163315_create_signup_table.php` — creates `signup` table (note singular name).
- `2025_10_13_000000_create_students_table.php` — students schema (includes department/course foreign keys).
- `2025_10_14_000001_create_departments_table.php`
- `2025_10_14_000002_create_courses_table.php`
- `2025_10_17_020714_create_faculty_table.php` — creates faculty table (singular `faculty`).
- `2025_10_19_114756_add_admin_id_to_signup_table.php` — alters `signup` table to add `admin_id`.
- `2025_10_19_120006_populate_admin_id_for_existing_users.php` — data migration to fill `admin_id` by reusing generation logic.

## Important notes & gotchas
- Migration Ordering:
  - The populate data migration depends on `admin_id` column existing. Ensure the `add_admin_id_to_signup_table` migration is placed earlier in the timestamp order than the populate migration (it is in this repo as `114756` vs `120006` — check these timestamps to confirm order).
- Using Models in Migrations:
  - `populate_admin_id_for_existing_users.php` uses the `Signup` model to update rows. This can fail if model code changes or if the model expects features that are not yet present during migration (e.g., relationships or new mutators). Best practice:
    - Use DB queries (`DB::table('signup')->update([...])`) for simple updates in migrations.
    - Or ensure models referenced are simple and present at runtime. Document this dependency clearly.
- Schema vs data migrations:
  - Prefer separating pure schema changes from costly data transformations. For large tables, consider batching or background jobs to avoid migration timeouts.
- Indexes & FK constraints:
  - Add explicit foreign key constraints on `department_id`, `course_id` where applicable. Add indexes for columns used frequently in `WHERE` clauses or joins.
- Backups:
  - Because migrations include data population, create database backups before running in production.
