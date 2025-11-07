// Imports React library and useState hook
// React is a JavaScript library for building user interfaces
// useState: Manages component state (data that can change)
import React, { useState } from 'react';
// Imports React Router components for navigation
// useNavigate: Programmatically navigate to different routes
// Link: Creates clickable links that navigate between pages without page reload
import { useNavigate, Link } from 'react-router-dom';

// Login Component
// This component displays a login form where users can enter their email and password
// After successful login, user data is stored in localStorage and user is redirected to dashboard
function Login() {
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
    // Sends login credentials to the API and handles the response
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
            // Stores user data in localStorage (browser's local storage)
            // This allows the app to remember the user is logged in
            if (data && data.data) {
                // Converts user data object to JSON string for storage
                // localStorage can only store strings, not objects
                localStorage.setItem('currentUser', JSON.stringify(data.data));
                // User data includes: id, admin_id, first_name, last_name, email, role
            }
            // Redirects to the welcome/dashboard page after successful login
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
            <h2 className="auth-title">Log in</h2>
            <form onSubmit={handleSubmit} className="auth-form">
                <div className="auth-field">
                    <label className="auth-label">Email</label>
                    <input name="email" type="email" value={formData.email} onChange={handleChange} className="auth-input" required />
                </div>
                <div className="auth-field auth-field-large">
                    <label className="auth-label">Password</label>
                    <input name="password" type="password" value={formData.password} onChange={handleChange} className="auth-input" required />
                </div>
                {error ? <div className="auth-error">{error}</div> : null}
                <button type="submit" disabled={loading} className="auth-button">
                    {loading ? 'Logging in…' : 'Log in'}
                </button>
            </form>
            <div className="auth-link-section">
                <span>Don't have an account? </span>
                <Link to="/signup">Create one</Link>
            </div>
        </div>
    );
}

export default Login;


