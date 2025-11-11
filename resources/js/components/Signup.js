import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Signup() {
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        // Clear error when user starts typing
        if (errors[e.target.name]) {
            setErrors({
                ...errors,
                [e.target.name]: ''
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        try {
            const response = await fetch('/api/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            // Safely parse JSON; backend might return HTML on errors (e.g., 419/500)
            const rawText = await response.text();
            let data = null;
            try {
                data = rawText ? JSON.parse(rawText) : null;
            } catch (_) {
                // not JSON; keep rawText
            }

            if (response.ok) {
                navigate('/login');
                return;
            }

            // Handle validation errors (422)
            if (data && data.errors) {
                setErrors(data.errors);
                return;
            }

            // Show detailed error for easier debugging
            const message = (data && (data.message || data.error)) || rawText || 'Request failed';
            alert(`Signup failed (status ${response.status}). ${message}`);
            console.error('Signup error:', { status: response.status, body: rawText });
        } catch (error) {
            alert('Network error. Please try again.');
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container auth-container-large">
            <h2 className="auth-title">Admin Signup</h2>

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