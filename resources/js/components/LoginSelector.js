// Imports React library
// React is a JavaScript library for building user interfaces
import React from 'react';
// Imports React Router Link component for navigation
// Link: Creates clickable links that navigate between pages without page reload
import { Link } from 'react-router-dom';

// LoginSelector Component
// This component displays a selection page where users can choose which login page to use
// Users can select between Admin, Student, or Faculty login pages
// This provides a clear entry point for users who don't know which login page to use
function LoginSelector() {
    return (
        <div className="auth-container" style={{ maxWidth: '600px', margin: '0 auto', padding: '40px' }}>
            {/* Page title - indicates this is a login selection page */}
            <h2 className="auth-title" style={{ marginBottom: '30px' }}>Select Login Type</h2>
            
            {/* Description text */}
            <p style={{ textAlign: 'center', marginBottom: '30px', color: '#666' }}>
                Please select your role to continue to the appropriate login page.
            </p>
            
            {/* Login option cards container */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Admin Login Card */}
                <Link 
                    to="/login/admin" 
                    style={{ 
                        textDecoration: 'none', 
                        display: 'block',
                        padding: '20px',
                        border: '2px solid #1976d2',
                        borderRadius: '8px',
                        backgroundColor: '#e3f2fd',
                        transition: 'all 0.3s',
                        cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#bbdefb';
                        e.currentTarget.style.transform = 'scale(1.02)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#e3f2fd';
                        e.currentTarget.style.transform = 'scale(1)';
                    }}
                >
                    {/* Admin icon and title */}
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '48px', marginBottom: '10px' }}>👨‍💼</div>
                        <h3 style={{ margin: '0 0 10px 0', color: '#1976d2' }}>Administrator</h3>
                        <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>
                            Login for system administrators
                        </p>
                    </div>
                </Link>

                {/* Student Login Card */}
                <Link 
                    to="/login/student" 
                    style={{ 
                        textDecoration: 'none', 
                        display: 'block',
                        padding: '20px',
                        border: '2px solid #388e3c',
                        borderRadius: '8px',
                        backgroundColor: '#e8f5e9',
                        transition: 'all 0.3s',
                        cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#c8e6c9';
                        e.currentTarget.style.transform = 'scale(1.02)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#e8f5e9';
                        e.currentTarget.style.transform = 'scale(1)';
                    }}
                >
                    {/* Student icon and title */}
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '48px', marginBottom: '10px' }}>🎓</div>
                        <h3 style={{ margin: '0 0 10px 0', color: '#388e3c' }}>Student</h3>
                        <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>
                            Login for students
                        </p>
                    </div>
                </Link>

                {/* Faculty Login Card */}
                <Link 
                    to="/login/faculty" 
                    style={{ 
                        textDecoration: 'none', 
                        display: 'block',
                        padding: '20px',
                        border: '2px solid #f57c00',
                        borderRadius: '8px',
                        backgroundColor: '#fff3e0',
                        transition: 'all 0.3s',
                        cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#ffe0b2';
                        e.currentTarget.style.transform = 'scale(1.02)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#fff3e0';
                        e.currentTarget.style.transform = 'scale(1)';
                    }}
                >
                    {/* Faculty icon and title */}
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '48px', marginBottom: '10px' }}>👨‍🏫</div>
                        <h3 style={{ margin: '0 0 10px 0', color: '#f57c00' }}>Faculty</h3>
                        <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>
                            Login for faculty members
                        </p>
                    </div>
                </Link>
            </div>

            {/* Link to signup page */}
            <div className="auth-link-section" style={{ marginTop: '30px', textAlign: 'center' }}>
                <span>Don't have an account? </span>
                <Link to="/signup">Create one</Link>
            </div>
        </div>
    );
}

// Exports the LoginSelector component so it can be imported in other files
export default LoginSelector;

