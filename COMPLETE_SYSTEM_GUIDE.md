# COMPLETE SYSTEM GUIDE - UNIVERSITY STUDENT MANAGEMENT SYSTEM

## TABLE OF CONTENTS
1. System Overview
2. Database Structure (ERD)
3. Authentication Flow
4. Role-Based Access Control (Privileges)
5. Security Measures
6. Code Explanations
7. Complete System Flow
8. API Endpoints

---

## 1. SYSTEM OVERVIEW

### What is this system?
A University Student Management System that allows:
- **Admins**: Full control (add, edit, delete, view everything)
- **Students**: Can enroll themselves, edit only their own records, view all data
- **Faculty**: Can enroll themselves, edit only their own records, view all data

### Key Features:
1. **Role-Based Authentication**: Separate login pages for Admin, Student, Faculty
2. **Self-Enrollment**: Students/Faculty can enroll themselves
3. **ID Assignment**: Admin assigns Student ID/Faculty ID after enrollment
4. **Edit Restrictions**: Users can only edit their own records (except admins)
5. **Feature Visibility**: Reports and System Settings are admin-only

---

## 2. DATABASE STRUCTURE (ERD)

```
┌─────────────────────────────────────────────────────────────────┐
│                      DATABASE ERD                                │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────────┐
│      SIGNUP          │  (User Accounts Table)
├──────────────────────┤
│ id (PK)              │
│ admin_id (UNIQUE)    │  ← Auto-generated (e.g., ADMJOHDOE123)
│ first_name           │
│ last_name            │
│ email (UNIQUE)       │  ← Used for login
│ password (HASHED)    │  ← Stored as hash
│ role                 │  ← 'admin', 'student', or 'faculty'
│ created_at           │
│ updated_at           │
└──────────────────────┘
         │
         │ (One-to-One or One-to-Zero relationship via email)
         │
         ├──────────────────┐
         │                  │
         ▼                  ▼
┌──────────────────┐  ┌──────────────────┐
│    STUDENTS      │  │     FACULTY      │
├──────────────────┤  ├──────────────────┤
│ id (PK)          │  │ id (PK)          │
│ student_id       │  │ faculty_id       │  ← Can be NULL (admin assigns)
│       (UNIQUE)   │  │       (UNIQUE)   │
│ name             │  │ name             │
│ email (UNIQUE)   │  │ email (UNIQUE)   │  ← Links to signup.email
│ phone            │  │ phone            │
│ gender           │  │ gender           │
│ date_of_birth    │  │ home_address     │
│ home_address     │  │ department       │
│ course           │  │ is_archived      │
│ department       │  │ created_at       │
│ is_archived      │  │ updated_at       │
│ created_at       │  └──────────────────┘
│ updated_at       │
└──────────────────┘

┌──────────────────────┐
│    DEPARTMENTS       │
├──────────────────────┤
│ id (PK)              │
│ name (UNIQUE)        │
│ created_at           │
│ updated_at           │
└──────────────────────┘
         │
         │ (One-to-Many)
         │
         ▼
┌──────────────────────┐
│      COURSES         │
├──────────────────────┤
│ id (PK)              │
│ department_id (FK)   │  ← Foreign key to departments.id
│ name                 │
│ created_at           │
│ updated_at           │
│ UNIQUE(department_id, name)
└──────────────────────┘
```

### Table Relationships:

1. **signup → students**: Linked by `email` (one signup can have one student record)
2. **signup → faculty**: Linked by `email` (one signup can have one faculty record)
3. **departments → courses**: One department has many courses (foreign key)
4. **students → departments**: Students belong to a department (stored as string)
5. **faculty → departments**: Faculty belong to a department (stored as string)

---

## 3. AUTHENTICATION FLOW

### Step-by-Step Authentication Process:

```
┌─────────────────────────────────────────────────────────────────┐
│                    AUTHENTICATION FLOW                          │
└─────────────────────────────────────────────────────────────────┘

STEP 1: USER SIGNS UP
─────────────────────
User visits /signup
    ↓
Fills form:
  - First Name
  - Last Name
  - Email
  - Password
  - Role (Student or Faculty) ← User chooses
    ↓
Clicks "Sign Up"
    ↓
Backend: SignupController.php → store() method
    ↓
Backend validates data
    ↓
SECURITY CHECK: Prevents admin role selection
    ↓
Backend creates account in 'signup' table
    ↓
Backend generates admin_id (e.g., ADMJOHDOE123)
    ↓
Backend saves role ('student' or 'faculty')
    ↓
User redirected to /login/select


STEP 2: USER CHOOSES LOGIN PAGE
───────────────────────────────
User sees /login/select page
    ↓
User clicks their role:
  - Admin Login
  - Student Login
  - Faculty Login
    ↓
Redirected to appropriate login page:
  - /login/admin
  - /login/student
  - /login/faculty


STEP 3: USER LOGS IN
────────────────────
User enters email and password
    ↓
Clicks "Log in as [Role]"
    ↓
Frontend sends POST /api/login
    ↓
Backend: SignupController.php → login() method
    ↓
Backend finds user by email
    ↓
Backend checks password (using Hash::check)
    ↓
If password correct:
    ↓
Backend returns user data:
  {
    id: 1,
    email: "student@email.com",
    first_name: "John",
    last_name: "Doe",
    admin_id: "ADMJOHDOE123",
    role: "student"  ← IMPORTANT!
  }
    ↓
Frontend receives response
    ↓
SECURITY CHECK: Frontend validates role matches login page
    ↓
If role matches:
    ↓
Frontend saves user data in localStorage
    ↓
Frontend redirects to /welcome (Dashboard)
    ↓
User is now logged in!


STEP 4: USER DATA STORAGE
─────────────────────────
User data stored in browser's localStorage:
  Key: 'currentUser'
  Value: {
    id: 1,
    email: "student@email.com",
    first_name: "John",
    last_name: "Doe",
    admin_id: "ADMJOHDOE123",
    role: "student"
  }
    ↓
This data is used throughout the app to check permissions
```

---

## 4. ROLE-BASED ACCESS CONTROL (PRIVILEGES)

### Privilege System Explained:

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRIVILEGE MATRIX                             │
└─────────────────────────────────────────────────────────────────┘

FEATURE                    │ ADMIN │ STUDENT │ FACULTY
───────────────────────────┼───────┼─────────┼─────────
Create Student             │  ✓    │   ✓*    │   ✗
Edit Any Student           │  ✓    │   ✗     │   ✗
Edit Own Student Record    │  ✓    │   ✓     │   ✗
Archive Student            │  ✓    │   ✗     │   ✗
───────────────────────────┼───────┼─────────┼─────────
Create Faculty             │  ✓    │   ✗     │   ✓*
Edit Any Faculty           │  ✓    │   ✗     │   ✗
Edit Own Faculty Record    │  ✓    │   ✗     │   ✓
Archive Faculty            │  ✓    │   ✗     │   ✗
───────────────────────────┼───────┼─────────┼─────────
View Reports               │  ✓    │   ✗     │   ✗
System Settings            │  ✓    │   ✗     │   ✗
Edit Profile               │  ✓    │   ✗     │   ✗
View Profile               │  ✓    │   ✓     │   ✓
───────────────────────────┼───────┼─────────┼─────────
View All Students          │  ✓    │   ✓     │   ✓
View All Faculty           │  ✓    │   ✓     │   ✓

* = Can only enroll themselves (not others)
```

### How Privileges Work:

#### 1. Privilege Checking Functions (auth.js)

```javascript
// FILE: resources/js/utils/auth.js

// Get current user from localStorage
getCurrentUser() → Returns user object or null

// Check user role
isAdmin() → Returns true if user.role === 'admin'
isStudent() → Returns true if user.role === 'student'
isFaculty() → Returns true if user.role === 'faculty'

// Check permissions
canEdit() → Returns true only if user is admin
canEditRecord(record) → Returns true if:
  - User is admin, OR
  - Record's email matches user's email

// Check enrollment permissions
canAddSelfAsStudent() → Returns true only if user is student
canAddSelfAsFaculty() → Returns true only if user is faculty
```

#### 2. How Edit Permissions Work:

```javascript
// Example: Student.js - Edit Button Logic

{canEditRecord(s) ? (
  // Show Edit button if:
  // - User is admin (can edit any record), OR
  // - Record's email === user's email (own record)
  <button onClick={() => startEdit(s)}>Edit</button>
) : (
  // Show "View Only" if user cannot edit
  <span>View Only</span>
)}
```

**Code Location**: `resources/js/components/Student.js` (Line 356-368)

**How it works**:
1. System gets current user from localStorage
2. System compares record's email with user's email
3. If match → User can edit
4. If admin → User can edit
5. Otherwise → "View Only"

#### 3. How Enrollment Works:

**Students**:
- Can see "Enroll Myself" button in Student tab
- Cannot see enrollment form in Faculty tab
- Cannot set Student ID (admin assigns it later)

**Faculty**:
- Can see "Enroll Myself" button in Faculty tab
- Cannot see enrollment form in Student tab
- Cannot set Faculty ID (admin assigns it later)

**Code Location**: 
- `resources/js/components/Student.js` (Line 468-482)
- `resources/js/components/Faculty.js` (Line 415-429)

---

## 5. SECURITY MEASURES

### Security Implementation:

```
┌─────────────────────────────────────────────────────────────────┐
│                    SECURITY MEASURES                            │
└─────────────────────────────────────────────────────────────────┘

1. PASSWORD SECURITY
───────────────────
- Passwords are hashed using bcrypt (Laravel's Hash facade)
- Passwords are never stored in plain text
- Password is never sent back to frontend after login
- Location: app/Models/signup.php → setPasswordAttribute() method


2. ROLE SECURITY
───────────────
- Users cannot select 'admin' role during signup
- Backend removes 'admin' role if someone tries to set it
- Default role is 'student' for security
- Location: app/Http/Controllers/SignupController.php (Line 51-55)


3. LOGIN PAGE SECURITY
──────────────────────
- Separate login pages for each role
- Frontend validates role after login
- If wrong role → Shows error and redirects to correct page
- Location: 
  - resources/js/components/StudentLogin.js (Line 82-96)
  - resources/js/components/AdminLogin.js (Line 51-65)
  - resources/js/components/FacultyLogin.js (Line 51-65)


4. EDIT PERMISSION SECURITY
───────────────────────────
- Users can only edit their own records (by email match)
- Admins can edit any record
- Frontend checks permissions before showing Edit button
- Location: resources/js/utils/auth.js → canEditRecord() function


5. ID ASSIGNMENT SECURITY
─────────────────────────
- Students/Faculty cannot set their own IDs
- Student ID / Faculty ID field is hidden from non-admins
- IDs are assigned by admin after enrollment
- Location: 
  - resources/js/components/Student.js (Line 392-412)
  - resources/js/components/Faculty.js (Line 349-383)


6. FEATURE ACCESS SECURITY
──────────────────────────
- Reports page: Admin only
- System Settings: Admin only
- Archive button: Admin only
- Location: Multiple files (Student.js, Faculty.js, etc.)


7. ENROLLMENT SECURITY
──────────────────────
- Students can only enroll as students
- Faculty can only enroll as faculty
- Cannot enroll in wrong role
- Location:
  - resources/js/utils/auth.js → canAddSelfAsStudent()
  - resources/js/utils/auth.js → canAddSelfAsFaculty()
```

---

## 6. CODE EXPLANATIONS

### 6.1 Signup Process

#### Frontend: Signup.js
**File**: `resources/js/components/Signup.js`

```javascript
// Line 16-18: Store form data
const [formData, setFormData] = useState({
    role: 'student'  // Default role
});

// Line 40-83: When user submits form
const handleSubmit = async (e) => {
    e.preventDefault();  // Don't reload page
    
    // Send form data to backend
    const response = await fetch('/api/signup', {
        method: 'POST',
        body: JSON.stringify(formData)  // Includes role
    });
    
    // If successful, go to login selector
    if (response.ok) {
        navigate('/login/select');
    }
};
```

**What it does**:
- User fills form with name, email, password, role
- Form data sent to backend
- Backend creates account
- User redirected to login selector

#### Backend: SignupController.php
**File**: `app/Http/Controllers/SignupController.php`

```php
// Line 33-87: Create new account
public function store(Request $request)
{
    // Validate form data
    $validatedData = $request->validate([
        'first_name' => 'required|string|max:255',
        'last_name' => 'required|string|max:255',
        'email' => 'required|email|unique:signup,email',
        'password' => 'required|string|min:6',
        'role' => 'sometimes|string|in:admin,student,faculty'
    ]);
    
    // SECURITY: Prevent admin role selection
    if (isset($validatedData['role']) && $validatedData['role'] === 'admin') {
        unset($validatedData['role']);  // Remove admin role
    }
    
    // Set default role to 'student'
    if (!isset($validatedData['role'])) {
        $validatedData['role'] = 'student';
    }
    
    // Generate admin_id (e.g., ADMJOHDOE123)
    $validatedData['admin_id'] = $this->generateAdminId(...);
    
    // Create account (password is automatically hashed)
    $signup = Signup::create($validatedData);
    
    return response()->json(['message' => 'Signup successful!']);
}
```

**What it does**:
- Validates form data
- Prevents admin role selection (security)
- Sets default role to 'student'
- Generates unique admin_id
- Creates account in database
- Returns success message

---

### 6.2 Login Process

#### Frontend: StudentLogin.js
**File**: `resources/js/components/StudentLogin.js`

```javascript
// Line 22-77: When user submits login form
const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Send email and password to backend
    const response = await fetch('/api/login', {
        method: 'POST',
        body: JSON.stringify(formData)
    });
    
    // Get response
    const data = await response.json();
    
    // SECURITY CHECK: Verify user is student
    if (data.data.role !== 'student') {
        setError('This login page is for students only.');
        // Redirect to correct login page
        if (data.data.role === 'admin') {
            setTimeout(() => navigate('/login/admin'), 2000);
        } else if (data.data.role === 'faculty') {
            setTimeout(() => navigate('/login/faculty'), 2000);
        }
        return;
    }
    
    // Save user data in localStorage
    localStorage.setItem('currentUser', JSON.stringify(data.data));
    
    // Go to dashboard
    navigate('/welcome');
};
```

**What it does**:
- Sends email and password to backend
- Backend returns user data with role
- Frontend checks if role is 'student'
- If not student → Shows error and redirects
- If student → Saves data and goes to dashboard

#### Backend: SignupController.php
**File**: `app/Http/Controllers/SignupController.php`

```php
// Line 243-298: Login method
public function login(Request $request)
{
    // Validate email and password
    $credentials = $request->validate([
        'email' => 'required|email',
        'password' => 'required|string'
    ]);
    
    // Find user by email
    $user = Signup::where('email', $credentials['email'])->first();
    
    // Check if user exists
    if (!$user) {
        return response()->json(['message' => 'Invalid credentials'], 401);
    }
    
    // Check if password is correct
    if (!\Hash::check($credentials['password'], $user->password)) {
        return response()->json(['message' => 'Invalid credentials'], 401);
    }
    
    // Return user data (WITHOUT password)
    return response()->json([
        'message' => 'Login successful',
        'data' => [
            'id' => $user->id,
            'email' => $user->email,
            'first_name' => $user->first_name,
            'last_name' => $user->last_name,
            'admin_id' => $user->admin_id,
            'role' => $user->role ?? 'student'  // IMPORTANT: Returns role
        ]
    ]);
}
```

**What it does**:
- Validates email and password
- Finds user in database
- Checks if password is correct (using Hash::check)
- Returns user data with role (password not included)

---

### 6.3 Privilege Checking

#### auth.js - Core Functions
**File**: `resources/js/utils/auth.js`

```javascript
// Line 9-26: Get current user
export const getCurrentUser = () => {
    try {
        const userStr = localStorage.getItem('currentUser');
        if (!userStr) return null;
        return JSON.parse(userStr);  // Convert string to object
    } catch (error) {
        return null;
    }
};

// Line 28-35: Check if admin
export const isAdmin = () => {
    const user = getCurrentUser();
    return user && user.role === 'admin';
};

// Line 82-85: Check if can edit record
export const canEditRecord = (record) => {
    if (isAdmin()) return true;  // Admin can edit anything
    return isOwnRecord(record);  // Others can only edit own record
};

// Line 70-74: Check if record belongs to user
export const isOwnRecord = (record) => {
    const userEmail = getUserEmail();
    if (!userEmail) return false;
    return record && record.email === userEmail;  // Compare emails
};
```

**What it does**:
- Gets user from localStorage
- Checks user's role
- Determines if user can edit a record
- Compares record's email with user's email

---

### 6.4 Student Enrollment

#### Frontend: Student.js
**File**: `resources/js/components/Student.js`

```javascript
// Line 116-148: Auto-fill email and name
useEffect(() => {
    // Only for students (not admins)
    if (canAddSelfAsStudent() && !canEdit()) {
        const currentUser = getCurrentUser();
        
        if (currentUser) {
            const userEmail = currentUser.email;
            const fullName = `${currentUser.first_name} ${currentUser.last_name}`;
            
            // Auto-fill email and name
            setNewStudent(prev => ({
                ...prev,
                email: prev.email || userEmail || '',
                name: prev.name || fullName || ''
            }));
        }
    }
}, [students]);

// Line 147-187: Create student record
const createStudent = async (e) => {
    e.preventDefault();
    
    const studentData = { ...newStudent };
    
    // If user is NOT admin, remove student_id
    if (!canEdit()) {
        delete studentData.student_id;  // Student cannot set ID
    }
    
    // Send data to backend
    const res = await fetch('/api/students', {
        method: 'POST',
        body: JSON.stringify(studentData)  // Without student_id
    });
    
    // If successful, add to list
    if (res.ok) {
        const data = await res.json();
        setStudents(prev => [data.data, ...prev]);
    }
};
```

**What it does**:
- Auto-fills email and name from signup account
- Removes student_id if user is not admin
- Sends data to backend
- Adds new record to list

#### Backend: StudentController.php
**File**: `app/Http/Controllers/StudentController.php`

```php
// Line 49-86: Create student record
public function store(Request $request)
{
    // Validate form data
    $data = $request->validate([
        'student_id' => 'nullable|string|max:50|unique:students,student_id',
        'name' => 'required|string|max:255',
        'email' => 'required|email|unique:students,email',
        // ... other fields
    ]);
    
    // If student_id is empty, set it to null
    if (empty($data['student_id']) || trim($data['student_id']) === '') {
        $data['student_id'] = null;  // Admin will assign later
    }
    
    // Create student record
    $student = Student::create($data);
    
    return response()->json(['message' => 'Created', 'data' => $student], 201);
}
```

**What it does**:
- Validates form data
- Allows student_id to be null
- Creates student record in database
- Returns created record

---

### 6.5 Edit Permissions

#### Frontend: Student.js
**File**: `resources/js/components/Student.js`

```javascript
// Line 354-368: Edit button logic
{canEditRecord(s) ? (
    // Show Edit button if user can edit
    <>
        <button onClick={() => startEdit(s)}>Edit</button>
        {/* Only admins can archive */}
        {canEdit() && (
            <button onClick={() => archiveStudent(s.id)}>Archive</button>
        )}
    </>
) : (
    // Show "View Only" if user cannot edit
    <span>View Only</span>
)}
```

**What it does**:
- Checks if user can edit record (admin or own record)
- Shows Edit button if can edit
- Shows Archive button only for admins
- Shows "View Only" if cannot edit

---

## 7. COMPLETE SYSTEM FLOW

### 7.1 Student Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    STUDENT COMPLETE FLOW                        │
└─────────────────────────────────────────────────────────────────┘

STEP 1: SIGN UP
───────────────
Student visits /signup
    ↓
Fills form (selects "Student" role)
    ↓
Backend creates account with role='student'
    ↓
Redirected to /login/select


STEP 2: LOGIN
─────────────
Student clicks "Student Login"
    ↓
Goes to /login/student
    ↓
Enters email and password
    ↓
Backend validates credentials
    ↓
Backend returns user data with role='student'
    ↓
Frontend validates role is 'student'
    ↓
Frontend saves user data in localStorage
    ↓
Redirected to /welcome (Dashboard)


STEP 3: ENROLLMENT
──────────────────
Student goes to "Student" tab
    ↓
Sees "Add New Student" form at bottom
    ↓
Form auto-fills:
  - Email (from signup account)
  - Name (from signup account)
    ↓
Student fills in:
  - Phone
  - Gender
  - Date of Birth
  - Home Address
  - Department
  - Course
    ↓
Student ID field is HIDDEN (admin will assign)
    ↓
Student clicks "Enroll Myself"
    ↓
System sends data to backend (without student_id)
    ↓
Backend creates student record (student_id = null)
    ↓
Student's record appears in list


STEP 4: EDIT OWN RECORD
───────────────────────
Student sees list of all students
    ↓
For their own record:
  - Sees "Edit" button
    ↓
For other records:
  - Sees "View Only"
    ↓
Student clicks "Edit" on their record
    ↓
Student modifies their information
    ↓
Student clicks "Save"
    ↓
Backend updates record
    ↓
Changes saved


STEP 5: ADMIN ASSIGNS ID
─────────────────────────
Admin goes to Student tab
    ↓
Admin sees student record with no Student ID
    ↓
Admin clicks "Edit"
    ↓
Admin enters Student ID (e.g., "000410")
    ↓
Admin clicks "Save"
    ↓
Student ID is now assigned
    ↓
Student can see their ID in Profile Settings
```

### 7.2 Admin Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    ADMIN COMPLETE FLOW                          │
└─────────────────────────────────────────────────────────────────┘

STEP 1: LOGIN
─────────────
Admin goes to /login/admin
    ↓
Enters email and password
    ↓
Backend validates credentials
    ↓
Backend returns user data with role='admin'
    ↓
Frontend validates role is 'admin'
    ↓
Frontend saves user data in localStorage
    ↓
Redirected to /welcome (Dashboard)


STEP 2: CREATE STUDENT
──────────────────────
Admin goes to "Student" tab
    ↓
Admin sees "Add New Student" form
    ↓
Admin fills in all fields including Student ID
    ↓
Admin clicks "Create Student"
    ↓
Backend creates student record with Student ID
    ↓
Student appears in list


STEP 3: EDIT ANY RECORD
───────────────────────
Admin sees list of all students
    ↓
Admin can edit ANY student record
    ↓
Admin clicks "Edit" on any record
    ↓
Admin modifies information
    ↓
Admin clicks "Save"
    ↓
Backend updates record


STEP 4: ARCHIVE RECORD
──────────────────────
Admin clicks "Archive" button on any record
    ↓
Backend sets is_archived = true
    ↓
Record is archived (hidden from list)


STEP 5: ASSIGN ID
─────────────────
Admin can assign Student ID/Faculty ID to any record
    ↓
Admin edits record
    ↓
Admin enters ID
    ↓
Admin saves
    ↓
ID is assigned
```

---

## 8. API ENDPOINTS

### Authentication Endpoints

```
POST /api/signup
  - Creates new user account
  - Body: { first_name, last_name, email, password, role }
  - Returns: { message, data }

POST /api/login
  - User login
  - Body: { email, password }
  - Returns: { message, data: { id, email, first_name, last_name, admin_id, role } }

PATCH /api/signup/{id}
  - Update user profile
  - Body: { first_name, last_name, email, password }
  - Returns: { message, data }
```

### Student Endpoints

```
GET /api/students
  - Get all students (with filters)
  - Query params: ?department=, ?course=, ?search=
  - Returns: Array of student objects

POST /api/students
  - Create new student
  - Body: { student_id (optional), name, email, phone, gender, date_of_birth, home_address, course, department }
  - Returns: { message, data }

PATCH /api/students/{id}
  - Update student
  - Body: { student_id, name, email, ... }
  - Returns: { message, data }

DELETE /api/students/{id}
  - Archive student (soft delete)
  - Returns: { message }
```

### Faculty Endpoints

```
GET /api/faculties
  - Get all faculty (with filters)
  - Query params: ?department=, ?search=
  - Returns: Array of faculty objects

POST /api/faculties
  - Create new faculty
  - Body: { faculty_id (optional), name, email, phone, gender, home_address, department }
  - Returns: { message, data }

PATCH /api/faculties/{id}
  - Update faculty
  - Body: { faculty_id, name, email, ... }
  - Returns: { message, data }

DELETE /api/faculties/{id}
  - Archive faculty (soft delete)
  - Returns: { message }
```

### Department & Course Endpoints

```
GET /api/departments
  - Get all departments
  - Returns: Array of department objects

POST /api/departments
  - Create new department
  - Body: { name }
  - Returns: { message, data }

PATCH /api/departments/{id}
  - Update department
  - Body: { name }
  - Returns: { message, data }

GET /api/courses
  - Get all courses (with filters)
  - Query params: ?department_id=
  - Returns: Array of course objects

POST /api/courses
  - Create new course
  - Body: { department_id, name }
  - Returns: { message, data }

PATCH /api/courses/{id}
  - Update course
  - Body: { department_id, name }
  - Returns: { message, data }
```

### Dashboard Endpoints

```
GET /api/dashboard-stats
  - Get dashboard statistics
  - Returns: { students, faculties, departments, students_by_department, faculties_by_department }
```

---

## 9. KEY CODE LOCATIONS

### Frontend Files

```
resources/js/components/
  ├── Signup.js              → Signup form
  ├── LoginSelector.js       → Login page selector
  ├── AdminLogin.js          → Admin login form
  ├── StudentLogin.js        → Student login form
  ├── FacultyLogin.js        → Faculty login form
  ├── Student.js             → Student management page
  ├── Faculty.js             → Faculty management page
  ├── ProfileSettings.js     → Profile settings page
  ├── SystemSettings.js      → System settings (admin only)
  └── Welcome.js             → Dashboard page

resources/js/utils/
  └── auth.js                → Privilege checking functions
```

### Backend Files

```
app/Http/Controllers/
  ├── SignupController.php   → Signup and login
  ├── StudentController.php  → Student CRUD operations
  ├── FacultyController.php  → Faculty CRUD operations
  └── DepartmentCourseController.php → Department/Course management

app/Models/
  ├── signup.php             → User account model
  ├── Student.php            → Student model
  ├── Faculty.php            → Faculty model
  ├── Department.php         → Department model
  └── Course.php             → Course model
```

---

## 10. SECURITY SUMMARY

### Security Measures Implemented:

1. **Password Hashing**: All passwords are hashed using bcrypt
2. **Role Validation**: Users cannot set admin role during signup
3. **Login Validation**: Frontend validates role matches login page
4. **Edit Permissions**: Users can only edit their own records (except admins)
5. **ID Assignment**: Students/Faculty cannot set their own IDs
6. **Feature Access**: Reports and System Settings are admin-only
7. **Enrollment Restrictions**: Students can only enroll as students, faculty as faculty

### Security Flow:

```
User Action → Frontend Check → Backend Check → Database
     ↓             ↓                ↓              ↓
  Request    Permission Check   Validation    Save/Update
```

---

## END OF GUIDE

This guide covers:
- System overview
- Database structure (ERD)
- Authentication flow
- Role-based access control
- Security measures
- Code explanations
- Complete system flow
- API endpoints

For questions or clarifications, refer to the code files mentioned in each section.

