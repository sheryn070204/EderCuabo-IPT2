// ============================================================================
// PRIVILEGE/PERMISSION CHECKING FUNCTIONS
// ============================================================================
// These functions check what the logged-in user can do
// Used everywhere in the app to show/hide buttons and features
// ============================================================================

// Gets the logged-in user from browser storage
export const getCurrentUser = () => {
    try {
        const userStr = localStorage.getItem('currentUser');
        if (!userStr) return null;
        return JSON.parse(userStr);
    } catch (error) {
        return null;
    }
};

// ============================================================================
// ROLE CHECKING - Who is the user?
// ============================================================================

// ADMIN CHECK - Returns true if user is admin
export const isAdmin = () => {
    const user = getCurrentUser();
    return user && user.role === 'admin';
};

// STUDENT CHECK - Returns true if user is student
export const isStudent = () => {
    const user = getCurrentUser();
    return user && user.role === 'student';
};

// FACULTY CHECK - Returns true if user is faculty
export const isFaculty = () => {
    const user = getCurrentUser();
    return user && user.role === 'faculty';
};

// ============================================================================
// PERMISSION CHECKING - What can the user do?
// ============================================================================

// ADMIN PRIVILEGE - Only admins can edit/add/delete
// STUDENT/FACULTY - Cannot edit (read-only)
export const canEdit = () => {
    return isAdmin();
};

// Gets user's role (admin/student/faculty)
export const getUserRole = () => {
    const user = getCurrentUser();
    return user ? (user.role || 'student') : null;
};

// Gets user's email
export const getUserEmail = () => {
    const user = getCurrentUser();
    return user ? user.email : null;
};

// ============================================================================
// RECORD OWNERSHIP - Does this record belong to the user?
// ============================================================================

// Checks if a record (student/faculty) belongs to the current user
// Compares record's email with user's email
// STUDENT/FACULTY - Can only edit their own record (email match)
export const isOwnRecord = (record) => {
    const userEmail = getUserEmail();
    if (!userEmail) return false;
    return record && record.email === userEmail;
};

// ============================================================================
// EDIT PERMISSION - Can user edit this specific record?
// ============================================================================

// ADMIN - Can edit ANY record
// STUDENT/FACULTY - Can edit ONLY their own record (email match)
export const canEditRecord = (record) => {
    if (isAdmin()) return true;  // Admin can edit anything
    return isOwnRecord(record);  // Others can only edit their own
};

// ============================================================================
// SELF-ENROLLMENT PERMISSION - Can user enroll themselves?
// ============================================================================

// STUDENT/FACULTY - Can add themselves
export const canAddSelf = () => {
    return isStudent() || isFaculty();
};

// STUDENT ONLY - Can enroll as student
// FACULTY/ADMIN - Cannot enroll as student
export const canAddSelfAsStudent = () => {
    return isStudent();
};

// FACULTY ONLY - Can enroll as faculty
// STUDENT/ADMIN - Cannot enroll as faculty
export const canAddSelfAsFaculty = () => {
    return isFaculty();
};

