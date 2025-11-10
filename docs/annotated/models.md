# Models — Annotated Overview

This document explains the Eloquent models under `app/Models`, important attributes, mutators, and gotchas.

## General
- Models use Eloquent ORM; confirm `timestamps` and `fillable`/`guarded` settings for mass assignment safety.
- Consider adding `casts` for boolean fields like `is_archived` and for dates.

## `Signup` (app/Models/Signup.php)
- Table: explicitly set to `signup` (`protected $table = 'signup';`) — it's singular.
- Password mutator: `setPasswordAttribute()` hashes password using `bcrypt`/`Hash::make($value)` when setting `password`.
- Admin ID: set/filled by controller when creating certain users.
- Suggestion: add `protected $hidden = ['password']` to avoid exposing hashed passwords in JSON.

## `User` (app/Models/User.php)
- Typical Laravel user model; ensure guarded/fillable properties are set and password mutator exists (mirrors Signup behaviour if both are used).
- If Laravel Sanctum is used in `composer.json`, consider adding `HasApiTokens` trait if token-based auth will be used.

## `Student`, `Faculty`, `Department`, `Course`
- Relationship hints:
  - Student belongsTo Department and Course.
  - Faculty may belongTo Department.
  - Department hasMany Courses and Students.
- Archive flag:
  - These models use an `is_archived` boolean—consider switching to `SoftDeletes` if you need deletion timestamps and automatic query scoping.
- Indexes:
  - Add DB indexes on frequently filtered columns (department_id, course_id, admin_id) in migrations for performance.

## Other suggestions
- Add unit tests for model mutators (password hashing) and relationship methods.
- Add model factories (in `database/factories/`) for seed data used in tests.
