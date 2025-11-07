// Imports React library and useState hook
// React is a JavaScript library for building user interfaces
// useState: Manages component state (data that can change)
import React, { useState } from 'react';
// Imports React Router components for navigation
// useNavigate: Programmatically navigate to different routes
// Link: Creates clickable links that navigate between pages without page reload
import { useNavigate, Link } from 'react-router-dom';

// FacultyLogin Component
// This component displays a login form specifically for faculty members
// After successful login, it validates that the user is a faculty before allowing access
// If a non-faculty tries to login here, they will be redirected to their appropriate login page
function FacultyLogin() {
    // State to store the form data (email and password)
    // Initial values are empty strings
    const [formData, setFormData] = useState({ email: '', password: '' });
    // State to track if login request is in progress
    // true = logging in (shows "Logging in..." on button), false = not logging in
    const [loading, setLoading] = useState(false);
    // State to store error messages
    // Empty string = no error, non-empty = error message to display
    const [error, setError] = useState('');
    // Hook to programmatically navigate to different routes
    // Example: navigate('/welcome') redirects to welcome page
    const navigate = useNavigate();

    // Handler function for when user types in input fields
    // Updates the formData state as user types
    const handleChange = (e) => {
        // Updates formData with the new value from the input field
        // e.target.name = name attribute of the input (e.g., "email" or "password")
        // e.target.value = current value in the input field
        // Spread operator (...) keeps all other fields unchanged
        setFormData({ ...formData, [e.target.name]: e.target.value });
        // Clears any previous error messages when user starts typing
        setError('');
    };

    // Handler function for when user submits the login form
    // Sends login credentials to the API and validates that user is a faculty
    const handleSubmit = async (e) => {
        // Prevents the default form submission behavior (page reload)
        // This allows us to handle the form submission with JavaScript
        e.preventDefault();
        // Sets loading state to true - shows "Logging in..." on the button
        setLoading(true);
        // Clears any previous error messages
        setError('');
        try {
            // Sends POST request to the login API endpoint
            // POST is used because we're sending data (email and password)
            const response = await fetch('/api/login', {
                method: 'POST',  // HTTP method for creating/sending data
                headers: { 'Content-Type': 'application/json' },  // Tells server we're sending JSON
                body: JSON.stringify(formData)  // Converts formData object to JSON string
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
                // If login failed, show error message
                // Uses error message from API response, or default message
                setError((data && (data.message || data.error)) || 'Login failed');
                return;  // Exit function early - don't redirect
            }

            // If we reach here, login was successful
            // SECURITY CHECK: Verify that the logged-in user is actually a faculty
            // This prevents admins/students from using the faculty login page
            if (data && data.data) {
                // Checks if the user's role is 'faculty'
                if (data.data.role !== 'faculty') {
                    // User is not a faculty - show error and redirect to appropriate login
                    setError('This login page is for faculty only. Please use the correct login page.');
                    // Redirects to appropriate login page based on user's role
                    if (data.data.role === 'admin') {
                        // Wait a moment to show error, then redirect
                        setTimeout(() => navigate('/login/admin'), 2000);
                    } else if (data.data.role === 'student') {
                        // Wait a moment to show error, then redirect
                        setTimeout(() => navigate('/login/student'), 2000);
                    }
                    return;  // Exit function early - don't store user data
                }
                
                // User is a faculty - store user data in localStorage
                // Converts user data object to JSON string for storage
                // localStorage can only store strings, not objects
                localStorage.setItem('currentUser', JSON.stringify(data.data));
                // User data includes: id, admin_id, first_name, last_name, email, role
            }
            // Redirects to the welcome/dashboard page after successful faculty login
            navigate('/welcome');
        } catch (err) {
            // If network error occurs (no internet, server down, etc.)
            setError('Network error');
            // Logs the error to browser console for debugging
            console.error(err);
        } finally {
            // Always runs, whether success or error
            // Resets loading state - hides "Logging in..." on button
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            {/* Page title - clearly indicates this is for faculty */}
            <h2 className="auth-title">Faculty Login</h2>
            {/* Login form - collects email and password */}
            <form onSubmit={handleSubmit} className="auth-form">
                {/* Email input field */}
                <div className="auth-field">
                    <label className="auth-label">Email</label>
                    <input 
                        name="email" 
                        type="email" 
                        value={formData.email} 
                        onChange={handleChange} 
                        className="auth-input" 
                        required 
                        placeholder="Enter your faculty email"
                    />
                </div>
                {/* Password input field */}
                <div className="auth-field auth-field-large">
                    <label className="auth-label">Password</label>
                    <input 
                        name="password" 
                        type="password" 
                        value={formData.password} 
                        onChange={handleChange} 
                        className="auth-input" 
                        required 
                        placeholder="Enter your password"
                    />
                </div>
                {/* Error message display - shows if login fails */}
                {error ? <div className="auth-error">{error}</div> : null}
                {/* Submit button - disabled while loading */}
                <button type="submit" disabled={loading} className="auth-button">
                    {loading ? 'Logging in…' : 'Log in as Faculty'}
                </button>
            </form>
            {/* Link to other login pages */}
            <div className="auth-link-section">
                <span>Not a faculty? </span>
                {/* Link to admin login page */}
                <Link to="/login/admin">Admin Login</Link>
                <span> or </span>
                {/* Link to student login page */}
                <Link to="/login/student">Student Login</Link>
            </div>
            {/* Link to signup page for new users */}
            <div className="auth-link-section" style={{ marginTop: '10px' }}>
                <span>Don't have an account? </span>
                <Link to="/signup">Create one</Link>
            </div>
        </div>
    );
}

// Exports the FacultyLogin component so it can be imported in other files
export default FacultyLogin;

