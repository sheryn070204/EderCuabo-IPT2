import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

// ========================================
// FACULTY LOGIN PAGE - FOR FACULTY ONLY
// ========================================
// What it does: Login form for faculty members
// Who can use: Only faculty
// Security: Checks if logged-in user is really faculty
function FacultyLogin() {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // When user types in form fields
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    // When user clicks "Log in as Faculty" button
    const handleSubmit = async (e) => {
        e.preventDefault();  // Don't reload page
        setLoading(true);    // Show "Logging in..."
        setError('');        // Clear errors
        
        try {
            // Send email and password to backend
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            // Get response from backend
            const text = await response.text();
            let data = null;
            try {
                data = text ? JSON.parse(text) : null;
            } catch (_) {
                // Ignore parsing errors
            }

            // If login failed
            if (!response.ok) {
                setError((data && (data.message || data.error)) || 'Login failed');
                return;
            }

            // ========================================
            // SECURITY CHECK: Verify user is faculty
            // ========================================
            // If user is NOT faculty, show error and redirect to correct login page
            if (data && data.data) {
                if (data.data.role !== 'faculty') {
                    setError('This login page is for faculty only. Please use the correct login page.');
                    // Redirect to correct login page
                    if (data.data.role === 'admin') {
                        setTimeout(() => navigate('/login/admin'), 2000);
                    } else if (data.data.role === 'student') {
                        setTimeout(() => navigate('/login/student'), 2000);
                    }
                    return;
                }
                
                // User is faculty - save user data in browser storage
                localStorage.setItem('currentUser', JSON.stringify(data.data));
            }
            
            // Go to dashboard
            navigate('/welcome');
        } catch (err) {
            setError('Network error');
        } finally {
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

