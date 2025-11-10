import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function ProfileSettings() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({});
    const [stats, setStats] = useState({ students: 0, faculties: 0, departments: 0 });
    const navigate = useNavigate();

    useEffect(() => {
        const currentUser = (() => {
            try { 
                return JSON.parse(localStorage.getItem('currentUser')) || null; 
            } catch (_) { 
                return null; 
            }
        })();
        
        if (!currentUser) {
            navigate('/login');
            return;
        }
        
        setUser(currentUser);
        setEditData({
            first_name: currentUser.first_name || '',
            last_name: currentUser.last_name || '',
            email: currentUser.email || ''
        });
        
        // Fetch stats
        fetchStats();
    }, [navigate]);

    const fetchStats = async () => {
        try {
            const response = await fetch('/api/dashboard-stats');
            const data = await response.json();
            if (response.ok) {
                setStats(data);
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        }
    };

    const handleEdit = () => {
        setIsEditing(true);
        setError('');
        setSuccess('');
    };

    const handleCancel = () => {
        setIsEditing(false);
        setEditData({
            first_name: user.first_name || '',
            last_name: user.last_name || '',
            email: user.email || ''
        });
        setError('');
        setSuccess('');
    };

    const handleSave = async () => {
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const response = await fetch(`/api/signup/${user.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editData)
            });

            const text = await response.text();
            let data = null;
            try { data = text ? JSON.parse(text) : null; } catch (_) {}

            if (!response.ok) {
                setError((data && data.message) || 'Update failed');
                return;
            }

            // Update localStorage with new data
            const updatedUser = { ...user, ...editData };
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            setUser(updatedUser);
            setIsEditing(false);
            setSuccess('Profile updated successfully!');
        } catch (e) {
            setError('Network error');
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('currentUser');
        navigate('/login');
    };

    const handleChange = (e) => {
        setEditData({
            ...editData,
            [e.target.name]: e.target.value
        });
    };

    if (!user) {
        return <div>Loading...</div>;
    }

    const displayName = `${user.first_name} ${user.last_name}`;

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <div className="brand">CONNETICUT<br/>UNIVERSITY</div>
                <nav className="nav">
                    <Link to="/welcome"><span className="nav-icon">📊</span> Dashboard</Link>
                    <Link to="/student"><span className="nav-icon">🎓</span> Student</Link>
                    <Link to="/faculty"><span className="nav-icon">👨‍🏫</span> Faculty</Link>
                    <Link to="/reports"><span className="nav-icon">📄</span> Reports</Link>
                    <Link to="/archive"><span className="nav-icon">📦</span> Archive</Link>
                    <Link to="/system-settings"><span className="nav-icon">⚙️</span> System Settings</Link>
                    <Link to="/profile-settings" className="active"><span className="nav-icon">👤</span> Profile Settings</Link>
                </nav>
            </aside>

            <main className="content">
                <div className="topbar">
                    <div className="title">PROFILE SETTINGS</div>
                    <div className="user-pill">{displayName}</div>
                </div>

                <section className="stats">
                    <div className="card">
                        <div>
                            <div className="label">Total number of Students</div>
                            <div className="value">{stats.students.toLocaleString()}</div>
                        </div>
                    </div>
                    <div className="card">
                        <div>
                            <div className="label">Total number of Faculties</div>
                            <div className="value">{stats.faculties.toLocaleString()}</div>
                        </div>
                    </div>
                    <div className="card">
                        <div>
                            <div className="label">Total number of Department</div>
                            <div className="value">{stats.departments.toLocaleString()}</div>
                        </div>
                    </div>
                </section>

                <section className="profile-section">
                    <div className="profile-header">
                        <div className="profile-avatar">
                            <div className="avatar-placeholder">
                                {user.first_name.charAt(0).toUpperCase()}{user.last_name.charAt(0).toUpperCase()}
                            </div>
                        </div>
                        <div className="profile-info">
                            <h2 className="profile-name">{displayName}</h2>
                            <p className="profile-role">Admin</p>
                        </div>
                    </div>

                    <div className="profile-form">
                        {error && <div className="error-message">{error}</div>}
                        {success && <div className="success-message">{success}</div>}
                        
                        <div className="form-group">
                            <label>Admin Name</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="first_name"
                                    value={editData.first_name}
                                    onChange={handleChange}
                                    className="form-input"
                                />
                            ) : (
                                <div className="form-display">{displayName}</div>
                            )}
                        </div>

                        <div className="form-group">
                            <label>Admin ID</label>
                            <div className="form-display">{user.admin_id || 'Not assigned'}</div>
                        </div>

                        <div className="form-group">
                            <label>Email</label>
                            {isEditing ? (
                                <input
                                    type="email"
                                    name="email"
                                    value={editData.email}
                                    onChange={handleChange}
                                    className="form-input"
                                />
                            ) : (
                                <div className="form-display">{user.email}</div>
                            )}
                        </div>

                        <div className="form-actions">
                            {isEditing ? (
                                <>
                                    <button 
                                        onClick={handleSave} 
                                        disabled={loading}
                                        className="btn btn-primary"
                                    >
                                        {loading ? 'Saving...' : 'Save Changes'}
                                    </button>
                                    <button 
                                        onClick={handleCancel}
                                        className="btn btn-secondary"
                                    >
                                        Cancel
                                    </button>
                                </>
                            ) : (
                                <button 
                                    onClick={handleEdit}
                                    className="btn btn-primary"
                                >
                                    Edit Admin
                                </button>
                            )}
                            <button 
                                onClick={handleLogout}
                                className="btn btn-danger"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default ProfileSettings;
