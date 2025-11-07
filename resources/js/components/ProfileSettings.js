// Imports React library and hooks (useState, useEffect)
// React is a JavaScript library for building user interfaces
// useState: Manages component state (data that can change)
// useEffect: Runs code when component mounts or when dependencies change
import React, { useState, useEffect } from 'react';
// Imports React Router components for navigation
// Link: Creates clickable links that navigate between pages without page reload
// useNavigate: Programmatically navigate to different routes
import { Link, useNavigate } from 'react-router-dom';
// Imports authentication utility functions
// These functions help check user roles and permissions
import { isAdmin, getUserRole } from '../utils/auth';

// ProfileSettings Component
// This component displays and allows editing of the current user's profile
// Shows user information, statistics, and allows profile updates (if user is admin)
function ProfileSettings() {
    // State to store the current user's data
    // null = not loaded yet, object = user data loaded
    const [user, setUser] = useState(null);
    // State to track if a save operation is in progress
    // true = saving, false = not saving
    const [loading, setLoading] = useState(false);
    // State to store error messages
    // Empty string = no error, non-empty = error message to display
    const [error, setError] = useState('');
    // State to store success messages
    // Empty string = no success message, non-empty = success message to display
    const [success, setSuccess] = useState('');
    // State to track if user is currently editing their profile
    // true = editing mode (shows input fields), false = view mode (shows text)
    const [isEditing, setIsEditing] = useState(false);
    // State to store the data being edited
    // This is a copy of user data that can be modified before saving
    const [editData, setEditData] = useState({});
    // State to store dashboard statistics
    // Contains counts of students, faculties, and departments
    const [stats, setStats] = useState({ students: 0, faculties: 0, departments: 0 });
    // State to store the student or faculty record (if user has enrolled)
    // This is used to show the actual Student ID or Faculty ID (not admin_id)
    const [enrollmentRecord, setEnrollmentRecord] = useState(null);
    // Hook to programmatically navigate to different routes
    // Example: navigate('/login') redirects to login page
    const navigate = useNavigate();

    // useEffect hook runs when component first loads (mounts)
    // This effect loads the current user from localStorage and initializes the component
    useEffect(() => {
        // Immediately invoked function expression (IIFE) to safely get user from localStorage
        // This pattern helps handle errors gracefully
        const currentUser = (() => {
            try { 
                // Gets user data from localStorage (browser's local storage)
                // localStorage stores data as strings, so we parse it back to an object
                return JSON.parse(localStorage.getItem('currentUser')) || null; 
            } catch (_) { 
                // If parsing fails (invalid JSON), return null
                // The underscore (_) means we're ignoring the error object
                return null; 
            }
        })();
        
        // If no user is found in localStorage, redirect to login page
        // This prevents unauthorized access to the profile page
        if (!currentUser) {
            navigate('/login');
            return;
        }
        
        // Sets the user state with the current user data
        // This makes the user data available throughout the component
        setUser(currentUser);
        // Initializes the edit form with current user data
        // This allows users to edit their profile information
        setEditData({
            first_name: currentUser.first_name || '',  // User's first name (empty string if not set)
            last_name: currentUser.last_name || '',    // User's last name (empty string if not set)
            email: currentUser.email || ''             // User's email (empty string if not set)
        });
        
        // Fetches dashboard statistics (student count, faculty count, etc.)
        fetchStats();
        
        // Fetches the student or faculty enrollment record (if user has enrolled)
        // This is used to show the actual Student ID or Faculty ID
        fetchEnrollmentRecord(currentUser);
    }, [navigate]);  // Only runs once when component mounts (empty dependency array)

    // Async function to fetch dashboard statistics from the API
    // async/await allows us to wait for the API response before continuing
    const fetchStats = async () => {
        try {
            // Sends GET request to the dashboard stats API endpoint
            // fetch() is a browser API for making HTTP requests
            const response = await fetch('/api/dashboard-stats');
            // Parses the JSON response into a JavaScript object
            // Example: {"students": 100, "faculties": 20, "departments": 5}
            const data = await response.json();
            // Checks if the response was successful (status code 200-299)
            if (response.ok) {
                // Updates the stats state with the fetched data
                // This triggers a re-render to show the new statistics
                setStats(data);
            }
        } catch (error) {
            // If the API request fails (network error, etc.), log the error
            // This prevents the app from crashing if the API is unavailable
            console.error('Failed to fetch stats:', error);
        }
    };
    
    // Async function to fetch the student or faculty enrollment record
    // This is used to show the actual Student ID or Faculty ID (not admin_id from signup)
    // Only fetches if user is a student or faculty (admins don't have enrollment records)
    const fetchEnrollmentRecord = async (currentUser) => {
        // Only fetch if user is a student or faculty
        if (!currentUser || !currentUser.email) return;
        
        try {
            // Gets the user's role to determine which table to query
            const userRole = currentUser.role || 'student';
            
            if (userRole === 'student') {
                // If user is a student, fetch their student record
                // Searches for a student record with matching email
                const response = await fetch('/api/students');
                const students = await response.json();
                // Finds the student record that matches the current user's email
                const studentRecord = students.find(s => s.email === currentUser.email);
                if (studentRecord) {
                    // If student record found, store it to show Student ID
                    setEnrollmentRecord(studentRecord);
                }
            } else if (userRole === 'faculty') {
                // If user is a faculty, fetch their faculty record
                // Searches for a faculty record with matching email
                const response = await fetch('/api/faculties');
                const faculties = await response.json();
                // Finds the faculty record that matches the current user's email
                const facultyRecord = faculties.find(f => f.email === currentUser.email);
                if (facultyRecord) {
                    // If faculty record found, store it to show Faculty ID
                    setEnrollmentRecord(facultyRecord);
                }
            }
        } catch (error) {
            // If the API request fails, log the error
            // This prevents the app from crashing if the API is unavailable
            console.error('Failed to fetch enrollment record:', error);
        }
    };

    // Handler function for when user clicks "Edit" button
    // Switches the component to editing mode
    const handleEdit = () => {
        // Sets editing mode to true - this shows input fields instead of text
        setIsEditing(true);
        // Clears any previous error messages
        setError('');
        // Clears any previous success messages
        setSuccess('');
    };

    // Handler function for when user clicks "Cancel" button
    // Exits editing mode and resets form data to original values
    const handleCancel = () => {
        // Sets editing mode to false - this shows text instead of input fields
        setIsEditing(false);
        // Resets the edit form data back to the original user data
        // This discards any unsaved changes
        setEditData({
            first_name: user.first_name || '',  // Reset to original first name
            last_name: user.last_name || '',    // Reset to original last name
            email: user.email || ''             // Reset to original email
        });
        // Clears any error messages
        setError('');
        // Clears any success messages
        setSuccess('');
    };

    // Handler function for when user clicks "Save Changes" button
    // Sends the updated profile data to the API
    const handleSave = async () => {
        // Sets loading state to true - shows "Saving..." on the button
        setLoading(true);
        // Clears any previous error messages
        setError('');
        // Clears any previous success messages
        setSuccess('');

        try {
            // Sends PATCH request to update user profile
            // PATCH is used for partial updates (only update fields that changed)
            const response = await fetch(`/api/signup/${user.id}`, {
                method: 'PATCH',  // HTTP method for partial updates
                headers: { 'Content-Type': 'application/json' },  // Tells server we're sending JSON
                body: JSON.stringify(editData)  // Converts editData object to JSON string
            });

            // Gets the response as text first (in case it's not valid JSON)
            const text = await response.text();
            // Tries to parse the response as JSON
            let data = null;
            try { 
                // If response is valid JSON, parse it
                data = text ? JSON.parse(text) : null; 
            } catch (_) {
                // If parsing fails, data stays null
                // The underscore (_) means we're ignoring the error
            }

            // Checks if the API request was successful
            if (!response.ok) {
                // If request failed, show error message
                // Uses error message from API response, or default message
                setError((data && data.message) || 'Update failed');
                return;  // Exit function early - don't update state
            }

            // If we reach here, the update was successful
            // Updates localStorage with new user data
            // Spread operator (...) copies all properties from user, then overwrites with editData
            const updatedUser = { ...user, ...editData };
            // Saves updated user data to localStorage
            // JSON.stringify converts object to JSON string for storage
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            // Updates the user state with new data
            setUser(updatedUser);
            // Exits editing mode - switches back to view mode
            setIsEditing(false);
            // Shows success message to user
            setSuccess('Profile updated successfully!');
        } catch (e) {
            // If network error occurs (no internet, server down, etc.)
            setError('Network error');
            // Logs the error to browser console for debugging
            console.error(e);
        } finally {
            // Always runs, whether success or error
            // Resets loading state - hides "Saving..." on button
            setLoading(false);
        }
    };

    // Handler function for when user clicks "Logout" button
    // Clears user data and redirects to login page
    const handleLogout = () => {
        // Removes user data from localStorage
        // This effectively logs the user out
        localStorage.removeItem('currentUser');
        // Redirects to the login page
        navigate('/login');
    };

    // Handler function for when user types in input fields
    // Updates the editData state as user types
    const handleChange = (e) => {
        // Updates editData with the new value from the input field
        // e.target.name = name attribute of the input (e.g., "first_name")
        // e.target.value = current value in the input field
        // Spread operator (...) keeps all other fields unchanged
        setEditData({
            ...editData,  // Keep all existing fields
            [e.target.name]: e.target.value  // Update only the field that changed
        });
    };

    // If user data hasn't loaded yet, show loading message
    // This prevents errors from trying to access user properties before they exist
    if (!user) {
        return <div>Loading...</div>;
    }

    // Creates a display name by combining first and last name
    // Example: "John Doe"
    const displayName = `${user.first_name} ${user.last_name}`;
    // Gets the user's role (admin, student, or faculty)
    // This is used to determine what features to show/hide
    const userRole = getUserRole() || 'student';
    // Checks if current user is an admin
    // Only admins can edit their profile
    const canEditProfile = isAdmin();

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <div className="brand">CONNETICUT<br/>UNIVERSITY</div>
                <nav className="nav">
                    <Link to="/welcome"><span className="nav-icon">📊</span> Dashboard</Link>
                    <Link to="/student"><span className="nav-icon">🎓</span> Student</Link>
                    <Link to="/faculty"><span className="nav-icon">👨‍🏫</span> Faculty</Link>
                    {/* Reports link - only visible to admins */}
                    {isAdmin() && <Link to="/reports"><span className="nav-icon">📄</span> Reports</Link>}
                    <Link to="/system-settings"><span className="nav-icon">⚙️</span> System Settings</Link>
                    <Link to="/profile-settings" className="active"><span className="nav-icon">👤</span> Profile Settings</Link>
                </nav>
            </aside>

            <main className="content">
                <div className="topbar">
                    <div className="title">PROFILE SETTINGS</div>
                    <div className="user-pill">{displayName}</div>
                </div>

                <section className="stats">
                    <div className="card">
                        <div>
                            <div className="label">Total number of Students</div>
                            <div className="value">{stats.students.toLocaleString()}</div>
                        </div>
                    </div>
                    <div className="card">
                        <div>
                            <div className="label">Total number of Faculties</div>
                            <div className="value">{stats.faculties.toLocaleString()}</div>
                        </div>
                    </div>
                    <div className="card">
                        <div>
                            <div className="label">Total number of Department</div>
                            <div className="value">{stats.departments.toLocaleString()}</div>
                        </div>
                    </div>
                </section>

                <section className="profile-section">
                    <div className="profile-header">
                        <div className="profile-avatar">
                            <div className="avatar-placeholder">
                                {user.first_name.charAt(0).toUpperCase()}{user.last_name.charAt(0).toUpperCase()}
                            </div>
                        </div>
                        <div className="profile-info">
                            {/* Displays the user's full name */}
                            <h2 className="profile-name">{displayName}</h2>
                            {/* Displays the user's role (Admin, Student, or Faculty) */}
                            {/* Capitalizes the first letter for better display */}
                            <p className="profile-role">
                                {userRole.charAt(0).toUpperCase() + userRole.slice(1)}
                            </p>
                        </div>
                    </div>

                    <div className="profile-form">
                        {error && <div className="error-message">{error}</div>}
                        {success && <div className="success-message">{success}</div>}
                        
                        <div className="form-group">
                            {/* Label for the first name field */}
                            {/* Changes label based on user role */}
                            <label>{userRole === 'admin' ? 'Admin First Name' : 'First Name'}</label>
                            {/* If in editing mode and user is admin, show input field */}
                            {/* Otherwise, show read-only text */}
                            {isEditing && canEditProfile ? (
                                <input
                                    type="text"
                                    name="first_name"
                                    value={editData.first_name}
                                    onChange={handleChange}
                                    className="form-input"
                                />
                            ) : (
                                <div className="form-display">{user.first_name || 'Not set'}</div>
                            )}
                        </div>

                        <div className="form-group">
                            {/* Label for the last name field */}
                            {/* Changes label based on user role */}
                            <label>{userRole === 'admin' ? 'Admin Last Name' : 'Last Name'}</label>
                            {/* If in editing mode and user is admin, show input field */}
                            {/* Otherwise, show read-only text */}
                            {isEditing && canEditProfile ? (
                                <input
                                    type="text"
                                    name="last_name"
                                    value={editData.last_name}
                                    onChange={handleChange}
                                    className="form-input"
                                />
                            ) : (
                                <div className="form-display">{user.last_name || 'Not set'}</div>
                            )}
                        </div>

                        <div className="form-group">
                            {/* Label for the ID field */}
                            {/* Changes label based on user role */}
                            <label>
                                {userRole === 'admin' ? 'Admin ID' : 
                                 userRole === 'student' ? 'Student ID' : 
                                 'Faculty ID'}
                            </label>
                            {/* Displays the user's ID (read-only) */}
                            {/* For admins: shows admin_id from signup table */}
                            {/* For students/faculty: shows student_id/faculty_id from enrollment record (if enrolled) */}
                            {/* SECURITY: This field is always read-only - IDs are assigned by administrators */}
                            <div className="form-display">
                                {userRole === 'admin' 
                                    ? (user.admin_id || 'Not assigned')
                                    : (enrollmentRecord 
                                        ? (userRole === 'student' 
                                            ? enrollmentRecord.student_id 
                                            : enrollmentRecord.faculty_id)
                                        : 'Not enrolled yet - ID will be assigned by administrator')
                                }
                            </div>
                            {/* Note for students/faculty about ID assignment */}
                            {userRole !== 'admin' && !enrollmentRecord && (
                                <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                                    Your {userRole === 'student' ? 'Student' : 'Faculty'} ID will be assigned by an administrator after enrollment.
                                </p>
                            )}
                        </div>

                        <div className="form-group">
                            {/* Label for the email field */}
                            <label>Email</label>
                            {/* If in editing mode and user is admin, show input field */}
                            {/* Otherwise, show read-only text */}
                            {isEditing && canEditProfile ? (
                                <input
                                    type="email"
                                    name="email"
                                    value={editData.email}
                                    onChange={handleChange}
                                    className="form-input"
                                />
                            ) : (
                                <div className="form-display">{user.email}</div>
                            )}
                        </div>

                        {/* Action buttons section */}
                        <div className="form-actions">
                            {/* If in editing mode, show Save and Cancel buttons */}
                            {isEditing ? (
                                <>
                                    {/* Save button - only enabled if user is admin */}
                                    <button 
                                        onClick={handleSave} 
                                        disabled={loading || !canEditProfile}
                                        className="btn btn-primary"
                                    >
                                        {loading ? 'Saving...' : 'Save Changes'}
                                    </button>
                                    {/* Cancel button - exits editing mode */}
                                    <button 
                                        onClick={handleCancel}
                                        className="btn btn-secondary"
                                    >
                                        Cancel
                                    </button>
                                </>
                            ) : (
                                /* If not in editing mode, show Edit button (only for admins) */
                                canEditProfile && (
                                    <button 
                                        onClick={handleEdit}
                                        className="btn btn-primary"
                                    >
                                        Edit Profile
                                    </button>
                                )
                            )}
                            {/* Logout button - always visible for all users */}
                            <button 
                                onClick={handleLogout}
                                className="btn btn-danger"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default ProfileSettings;
