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
        <div style={{ maxWidth: '380px', margin: '60px auto', background: '#fff', padding: 20, borderRadius: 8, border: '1px solid #e5e7eb' }}>
            <h2 style={{ marginBottom: 16 }}>Log in</h2>
            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: 12 }}>
                    <label>Email</label>
                    <input name="email" type="email" value={formData.email} onChange={handleChange} style={{ width: '100%', padding: 8, marginTop: 6 }} required />
                </div>
                <div style={{ marginBottom: 16 }}>
                    <label>Password</label>
                    <input name="password" type="password" value={formData.password} onChange={handleChange} style={{ width: '100%', padding: 8, marginTop: 6 }} required />
                </div>
                {error ? <div style={{ color: 'red', marginBottom: 12 }}>{error}</div> : null}
                <button type="submit" disabled={loading} style={{ width: '100%', padding: 10, background: '#0f62fe', color: '#fff', border: 'none', borderRadius: 6, cursor: loading ? 'not-allowed' : 'pointer' }}>
                    {loading ? 'Logging in…' : 'Log in'}
                </button>
            </form>
            <div style={{ marginTop: 12, textAlign: 'center' }}>
                <span>Don't have an account? </span>
                <Link to="/signup">Create one</Link>
            </div>
        </div>
    );
}

export default Login;


