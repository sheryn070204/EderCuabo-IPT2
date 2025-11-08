// ============================================================================
// STUDENT LOGIN PAGE
// ============================================================================
// This is the login page for STUDENTS only
// If admin/faculty tries to login here, they will be redirected
// ============================================================================

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function StudentLogin() {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    // ========================================================================
    // STEP 1: STUDENT LOGS IN
    // ========================================================================
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            // Send email and password to backend
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const text = await response.text();
            let data = null;
            try { 
                data = text ? JSON.parse(text) : null; 
            } catch (_) {}

            // If login failed, show error
            if (!response.ok) {
                setError((data && (data.message || data.error)) || 'Login failed');
                return;
            }

            // ====================================================================
            // STEP 2: SECURITY CHECK - Is the user actually a student?
            // ====================================================================
            if (data && data.data) {
                // CHECK: User's role must be 'student'
                if (data.data.role !== 'student') {
                    // NOT A STUDENT - Show error and redirect
                    setError('This login page is for students only.');
                    
                    // Redirect to correct login page
                    if (data.data.role === 'admin') {
                        setTimeout(() => navigate('/login/admin'), 2000);
                    } else if (data.data.role === 'faculty') {
                        setTimeout(() => navigate('/login/faculty'), 2000);
                    }
                    return;
                }
                
                // ================================================================
                // STEP 3: STUDENT LOGIN SUCCESSFUL
                // ================================================================
                // Save user data in browser storage (includes role: 'student')
                localStorage.setItem('currentUser', JSON.stringify(data.data));
                // User data saved: { id, email, first_name, last_name, role: 'student' }
            }
            
            // Redirect to dashboard
            navigate('/welcome');
            
        } catch (err) {
            setError('Network error');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            {/* Page title - clearly indicates this is for students */}
            <h2 className="auth-title">Student Login</h2>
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
                        placeholder="Enter your student email"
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
                    {loading ? 'Logging in…' : 'Log in as Student'}
                </button>
            </form>
            {/* Link to other login pages */}
            <div className="auth-link-section">
                <span>Not a student? </span>
                {/* Link to admin login page */}
                <Link to="/login/admin">Admin Login</Link>
                <span> or </span>
                {/* Link to faculty login page */}
                <Link to="/login/faculty">Faculty Login</Link>
            </div>
            {/* Link to signup page for new users */}
            <div className="auth-link-section" style={{ marginTop: '10px' }}>
                <span>Don't have an account? </span>
                <Link to="/signup">Create one</Link>
            </div>
        </div>
    );
}

// Exports the StudentLogin component so it can be imported in other files
export default StudentLogin;

