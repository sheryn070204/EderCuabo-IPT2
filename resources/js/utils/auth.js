// Utility functions for authentication and role checking
// This file provides helper functions to check user roles and permissions
// Used throughout the application to determine what features users can access

/**
 * Gets the current user from localStorage
 * @returns {Object|null} The current user object or null if not logged in
 */
export const getCurrentUser = () => {
    // Tries to get user data from localStorage (browser's local storage)
    // localStorage stores data even after browser is closed
    try {
        // Gets the 'currentUser' item from localStorage
        const userStr = localStorage.getItem('currentUser');
        // If no user data exists, return null
        if (!userStr) return null;
        // Parses the JSON string back into a JavaScript object
        // Example: '{"id":1,"email":"user@example.com"}' becomes {id:1, email:"user@example.com"}
        return JSON.parse(userStr);
    } catch (error) {
        // If parsing fails (invalid JSON), return null
        // This prevents errors if localStorage data is corrupted
        console.error('Error parsing user data:', error);
        return null;
    }
};

/**
 * Checks if the current user is an admin
 * @returns {boolean} True if user is admin, false otherwise
 */
export const isAdmin = () => {
    // Gets the current user from localStorage
    const user = getCurrentUser();
    // Checks if user exists and has role === 'admin'
    // Returns true only if user is an admin
    // Returns false if user is student, faculty, or not logged in
    return user && user.role === 'admin';
};

/**
 * Checks if the current user is a student
 * @returns {boolean} True if user is student, false otherwise
 */
export const isStudent = () => {
    // Gets the current user from localStorage
    const user = getCurrentUser();
    // Checks if user exists and has role === 'student'
    // Returns true only if user is a student
    return user && user.role === 'student';
};

/**
 * Checks if the current user is a faculty
 * @returns {boolean} True if user is faculty, false otherwise
 */
export const isFaculty = () => {
    // Gets the current user from localStorage
    const user = getCurrentUser();
    // Checks if user exists and has role === 'faculty'
    // Returns true only if user is a faculty
    return user && user.role === 'faculty';
};

/**
 * Checks if the current user can edit (only admins can edit)
 * @returns {boolean} True if user can edit, false otherwise
 */
export const canEdit = () => {
    // Only admins can edit/add/delete data
    // Students and faculty can only read (view) data
    return isAdmin();
};

/**
 * Gets the user's role
 * @returns {string|null} The user's role ('admin', 'student', 'faculty') or null
 */
export const getUserRole = () => {
    // Gets the current user from localStorage
    const user = getCurrentUser();
    // Returns the user's role if user exists, otherwise returns null
    // Defaults to 'student' if role is not set (for backward compatibility)
    return user ? (user.role || 'student') : null;
};

/**
 * Gets the current user's email
 * @returns {string|null} The user's email or null
 */
export const getUserEmail = () => {
    // Gets the current user from localStorage
    const user = getCurrentUser();
    // Returns the user's email if user exists, otherwise returns null
    return user ? user.email : null;
};

/**
 * Checks if a record belongs to the current user (by email match)
 * @param {Object} record - The record to check (student or faculty)
 * @returns {boolean} True if record belongs to current user, false otherwise
 */
export const isOwnRecord = (record) => {
    // Gets the current user's email
    const userEmail = getUserEmail();
    // If no user email, return false
    if (!userEmail) return false;
    // Checks if the record's email matches the current user's email
    // This allows students/faculty to edit only their own records
    return record && record.email === userEmail;
};

/**
 * Checks if the current user can edit a specific record
 * @param {Object} record - The record to check (student or faculty)
 * @returns {boolean} True if user can edit, false otherwise
 */
export const canEditRecord = (record) => {
    // Admins can edit any record
    if (isAdmin()) return true;
    // Students and faculty can only edit their own records
    // Checks if the record belongs to the current user (by email match)
    return isOwnRecord(record);
};

/**
 * Checks if the current user can add themselves
 * @returns {boolean} True if user can add themselves, false otherwise
 */
export const canAddSelf = () => {
    // Students and faculty can add themselves
    // Admins can add anyone (handled separately)
    return isStudent() || isFaculty();
};

/**
 * Checks if the current user can add themselves as a student
 * @returns {boolean} True if user can add themselves as a student, false otherwise
 */
export const canAddSelfAsStudent = () => {
    // Only students can add themselves as students
    // Admins can add anyone (handled separately)
    return isStudent();
};

/**
 * Checks if the current user can add themselves as a faculty
 * @returns {boolean} True if user can add themselves as a faculty, false otherwise
 */
export const canAddSelfAsFaculty = () => {
    // Only faculty can add themselves as faculty
    // Admins can add anyone (handled separately)
    return isFaculty();
};

