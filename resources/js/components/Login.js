import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const text = await response.text();
            let data = null;
            try { data = text ? JSON.parse(text) : null; } catch (_) {}

            if (!response.ok) {
                setError((data && (data.message || data.error)) || 'Login failed');
                return;
            }

            if (data && data.data) {
                localStorage.setItem('currentUser', JSON.stringify(data.data));
            }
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
            <h2 className="auth-title">Admin Log In</h2>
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


