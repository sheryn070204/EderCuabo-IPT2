// Imports React library and useState hook
// React is a JavaScript library for building user interfaces
// useState: Manages component state (data that can change)
import React, { useState } from 'react';
// Imports React Router components for navigation
// useNavigate: Programmatically navigate to different routes
import { useNavigate } from 'react-router-dom';

// Signup Component
// This component displays a registration form where new users can create an account
// After successful signup, users are redirected to the login selector page
// New users default to 'student' role for security
function Signup() {
    // State to store the form data (first name, last name, email, password, role)
    // Initial values are empty strings
    const [formData, setFormData] = useState({
        first_name: '',  // User's first name
        last_name: '',   // User's last name
        email: '',       // User's email address (used for login)
        password: '',    // User's password (will be hashed on backend)
        role: 'student' // User's role: 'student' or 'faculty' (defaults to 'student')
        // NOTE: 'admin' role cannot be selected - only admins can create admin accounts
    });
    // State to track if signup request is in progress
    // true = signing up (shows "Signing up..." on button), false = not signing up
    const [loading, setLoading] = useState(false);
    // State to store validation error messages
    // Empty object = no errors, object with keys = field-specific error messages
    const [errors, setErrors] = useState({});
    // Hook to programmatically navigate to different routes
    // Example: navigate('/login/select') redirects to login selector page
    const navigate = useNavigate();

    // Handler function for when user types in input fields
    // Updates the formData state as user types
    const handleChange = (e) => {
        // Updates formData with the new value from the input field
        // e.target.name = name attribute of the input (e.g., "first_name", "email")
        // e.target.value = current value in the input field
        // Spread operator (...) keeps all other fields unchanged
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        // Clears error message for this field when user starts typing
        // This provides immediate feedback that the error is being addressed
        if (errors[e.target.name]) {
            setErrors({
                ...errors,
                [e.target.name]: ''  // Clear the error for this specific field
            });
        }
    };

    // Handler function for when user submits the signup form
    // Sends registration data to the API and handles the response
    const handleSubmit = async (e) => {
        // Prevents the default form submission behavior (page reload)
        // This allows us to handle the form submission with JavaScript
        e.preventDefault();
        // Sets loading state to true - shows "Signing up..." on the button
        setLoading(true);
        // Clears any previous error messages
        setErrors({});

        try {
            // Sends POST request to the signup API endpoint
            // POST is used because we're creating a new user account
            const response = await fetch('/api/signup', {
                method: 'POST',  // HTTP method for creating/sending data
                headers: {
                    'Content-Type': 'application/json',  // Tells server we're sending JSON
                },
                body: JSON.stringify(formData)  // Converts formData object to JSON string
            });

            // Gets the response as text first (in case it's not valid JSON)
            // Backend might return HTML on errors (e.g., 419 CSRF token, 500 server error)
            const rawText = await response.text();
            // Tries to parse the response as JSON
            let data = null;
            try {
                // If response is valid JSON, parse it
                data = rawText ? JSON.parse(rawText) : null;
            } catch (_) {
                // If parsing fails, data stays null
                // The underscore (_) means we're ignoring the error
                // rawText will be used for error messages if needed
            }

            // Checks if the API request was successful
            if (response.ok) {
                // If signup was successful, redirect to login selector page
                // Users can then choose which login page to use (admin, student, or faculty)
                navigate('/login/select');
                return;  // Exit function early - don't show errors
            }

            // Handle validation errors (HTTP status 422 - Unprocessable Entity)
            // These are field-specific errors (e.g., email already exists, password too short)
            if (data && data.errors) {
                // Sets errors state with field-specific error messages
                // Example: { email: ['Email already taken'], password: ['Password too short'] }
                setErrors(data.errors);
                return;  // Exit function early - don't show generic error
            }

            // If we reach here, there was an error but no validation errors
            // Show detailed error message for easier debugging
            const message = (data && (data.message || data.error)) || rawText || 'Request failed';
            alert(`Signup failed (status ${response.status}). ${message}`);
            // Logs the error to browser console for debugging
            console.error('Signup error:', { status: response.status, body: rawText });
        } catch (error) {
            // If network error occurs (no internet, server down, etc.)
            alert('Network error. Please try again.');
            // Logs the error to browser console for debugging
            console.error('Error:', error);
        } finally {
            // Always runs, whether success or error
            // Resets loading state - hides "Signing up..." on button
            setLoading(false);
        }
    };

    return (
        <div className="auth-container auth-container-large">
            <h2 className="auth-title">Sign Up</h2>

            <form onSubmit={handleSubmit} className="auth-form">
                <div className="auth-field auth-field-large">
                    <label className="auth-label">First Name:</label>
                    <input
                        type="text"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleChange}
                        className={errors.first_name ? 'auth-input auth-input-error' : 'auth-input'}
                        required
                    />
                    {errors.first_name && (
                        <span className="auth-error-inline">
                            {errors.first_name[0]}
                        </span>
                    )}
                </div>

                <div className="auth-field auth-field-large">
                    <label className="auth-label">Last Name:</label>
                    <input
                        type="text"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        className={errors.last_name ? 'auth-input auth-input-error' : 'auth-input'}
                        required
                    />
                    {errors.last_name && (
                        <span className="auth-error-inline">
                            {errors.last_name[0]}
                        </span>
                    )}
                </div>

                <div className="auth-field auth-field-large">
                    <label className="auth-label">Email:</label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={errors.email ? 'auth-input auth-input-error' : 'auth-input'}
                        required
                    />
                    {errors.email && (
                        <span className="auth-error-inline">
                            {errors.email[0]}
                        </span>
                    )}
                </div>

                <div className="auth-field auth-field-large">
                    <label className="auth-label">Password:</label>
                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className={errors.password ? 'auth-input auth-input-error' : 'auth-input'}
                        required
                    />
                    {errors.password && (
                        <span className="auth-error-inline">
                            {errors.password[0]}
                        </span>
                    )}
                </div>

                <div className="auth-field auth-field-large">
                    <label className="auth-label">I am a:</label>
                    <select
                        name="role"
                        value={formData.role}
                        onChange={handleChange}
                        className={errors.role ? 'auth-input auth-input-error' : 'auth-input'}
                        required
                        style={{ padding: '10px', fontSize: '16px' }}
                    >
                        <option value="student">Student</option>
                        <option value="faculty">Faculty</option>
                        {/* Admin role is not available - only existing admins can create admin accounts */}
                    </select>
                    {errors.role && (
                        <span className="auth-error-inline">
                            {errors.role[0]}
                        </span>
                    )}
                    <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                        Select your role. This determines which login page you should use.
                    </p>
                </div>

                <button 
                    type="submit" 
                    disabled={loading}
                    className="auth-button auth-button-primary"
                >
                    {loading ? 'Signing up...' : 'Sign Up'}
                </button>
            </form>
        </div>
    );
}

export default Signup;