import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// ========================================
// SIGNUP PAGE - FOR ALL USERS
// ========================================
// What it does: Shows form to create new account
// Who can use: Anyone (students, faculty)
// Note: Admin role cannot be selected here (security)
function Signup() {
    // Store form data (what user types)
    const [formData, setFormData] = useState({
        first_name: '',  // User's first name
        last_name: '',   // User's last name
        email: '',       // User's email (for login)
        password: '',    // User's password
        role: 'student' // Role: 'student' or 'faculty' (defaults to 'student')
    });
    
    const [loading, setLoading] = useState(false);  // Shows "Signing up..." on button
    const [errors, setErrors] = useState({});       // Stores error messages
    const navigate = useNavigate();                  // For redirecting to other pages

    // When user types in form fields
    const handleChange = (e) => {
        // Update the form data with what user typed
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        // Clear error message when user starts typing
        if (errors[e.target.name]) {
            setErrors({
                ...errors,
                [e.target.name]: ''
            });
        }
    };

    // When user clicks "Sign Up" button
    const handleSubmit = async (e) => {
        e.preventDefault();  // Don't reload page
        setLoading(true);    // Show "Signing up..."
        setErrors({});       // Clear errors

        try {
            // Send form data to backend to create account
            const response = await fetch('/api/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            // Get response from backend
            const rawText = await response.text();
            let data = null;
            try {
                data = rawText ? JSON.parse(rawText) : null;
            } catch (_) {
                // Ignore parsing errors
            }

            // If signup successful
            if (response.ok) {
                navigate('/login/select');  // Go to login selector page
                return;
            }

            // If validation errors (email taken, password too short, etc.)
            if (data && data.errors) {
                setErrors(data.errors);  // Show error messages
                return;
            }

            // Other errors
            const message = (data && (data.message || data.error)) || rawText || 'Request failed';
            alert(`Signup failed (status ${response.status}). ${message}`);
        } catch (error) {
            alert('Network error. Please try again.');
        } finally {
            setLoading(false);  // Hide "Signing up..."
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
                        {/* NOTE: Admin role NOT available - only existing admins can create admin accounts */}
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