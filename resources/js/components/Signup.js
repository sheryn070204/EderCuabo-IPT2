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
        <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px' }}>
            <h2>Sign Up</h2>

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '15px' }}>
                    <label>First Name:</label>
                    <input
                        type="text"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleChange}
                        style={{ 
                            width: '100%', 
                            padding: '8px', 
                            marginTop: '5px',
                            border: errors.first_name ? '1px solid red' : '1px solid #ccc'
                        }}
                        required
                    />
                    {errors.first_name && (
                        <span style={{ color: 'red', fontSize: '14px' }}>
                            {errors.first_name[0]}
                        </span>
                    )}
                </div>

                <div style={{ marginBottom: '15px' }}>
                    <label>Last Name:</label>
                    <input
                        type="text"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        style={{ 
                            width: '100%', 
                            padding: '8px', 
                            marginTop: '5px',
                            border: errors.last_name ? '1px solid red' : '1px solid #ccc'
                        }}
                        required
                    />
                    {errors.last_name && (
                        <span style={{ color: 'red', fontSize: '14px' }}>
                            {errors.last_name[0]}
                        </span>
                    )}
                </div>

                <div style={{ marginBottom: '15px' }}>
                    <label>Email:</label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        style={{ 
                            width: '100%', 
                            padding: '8px', 
                            marginTop: '5px',
                            border: errors.email ? '1px solid red' : '1px solid #ccc'
                        }}
                        required
                    />
                    {errors.email && (
                        <span style={{ color: 'red', fontSize: '14px' }}>
                            {errors.email[0]}
                        </span>
                    )}
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <label>Password:</label>
                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        style={{ 
                            width: '100%', 
                            padding: '8px', 
                            marginTop: '5px',
                            border: errors.password ? '1px solid red' : '1px solid #ccc'
                        }}
                        required
                    />
                    {errors.password && (
                        <span style={{ color: 'red', fontSize: '14px' }}>
                            {errors.password[0]}
                        </span>
                    )}
                </div>

                <button 
                    type="submit" 
                    disabled={loading}
                    style={{
                        width: '100%',
                        padding: '10px',
                        backgroundColor: loading ? '#ccc' : '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: loading ? 'not-allowed' : 'pointer'
                    }}
                >
                    {loading ? 'Signing up...' : 'Sign Up'}
                </button>
            </form>
        </div>
    );
}

export default Signup;