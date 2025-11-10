import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function Faculty() {
    const [faculties, setFaculties] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [filters, setFilters] = useState({ department: '', search: '' });
    const [deptList, setDeptList] = useState([]);
    
    // Add stats state for dynamic tally boxes
    const [stats, setStats] = useState({ students: 0, faculties: 0, departments: 0 });

    const [newFaculty, setNewFaculty] = useState({
        name: '',
        faculty_id: '',
        email: '',
        phone: '',
        gender: '',
        date_of_birth: '',
        home_address: '',
        department: ''
    });

    // Date of birth parts (same UX as Students: Month/Day/Year dropdowns)
    const [dob, setDob] = useState({ day: '', month: '', year: '' });

    const [editingId, setEditingId] = useState(null);
    const [editValues, setEditValues] = useState({});

    useEffect(() => {
        (async () => {
            try {
                const d = await fetch('/api/departments').then(r => r.json());
                setDeptList(d);
            } catch (_) {}
        })();
    }, []);

    // Add function to fetch stats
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

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchFaculties = async () => {
        setLoading(true);
        setError('');
        try {
            const params = new URLSearchParams();
            if (filters.department) params.append('department', filters.department);
            if (filters.search) params.append('search', filters.search);
            const res = await fetch('/api/faculties?' + params.toString());
            const text = await res.text();
            const data = text ? JSON.parse(text) : [];
            if (!res.ok) {
                console.error('API Error:', res.status, text);
                setError(`Failed to load faculties: ${res.status}`);
                return;
            }
            setFaculties(data);
        } catch (e) {
            console.error('Fetch Error:', e);
            setError('Network error loading faculties');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchFaculties(); }, []);
    useEffect(() => { fetchFaculties(); }, [filters.department, filters.search]);

    const createFaculty = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/faculties', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newFaculty)
            });
            const text = await res.text();
            const data = text ? JSON.parse(text) : null;
            if (!res.ok) {
                const message = (data && data.message) || 'Create failed';
                setError(message);
                return;
            }
            if (data && data.data) {
                setFaculties(prev => [data.data, ...prev]);
                // Update stats after adding new faculty
                fetchStats();
            }
            setNewFaculty({ name: '', faculty_id: '', email: '', phone: '', gender: '', date_of_birth: '', home_address: '', department: '' });
            setDob({ day: '', month: '', year: '' });
        } catch (e) {
            console.error(e);
            setError('Network error');
        } finally {
            setLoading(false);
        }
    };

    const startEdit = (f) => {
        setEditingId(f.id);
        setEditValues({ ...f });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditValues({});
    };

    const saveEdit = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`/api/faculties/${editingId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editValues)
            });
            const text = await res.text();
            const data = text ? JSON.parse(text) : null;
            if (!res.ok) {
                setError((data && data.message) || 'Update failed');
                return;
            }
            const updated = data && data.data ? data.data : editValues;
            setFaculties(prev => prev.map(p => (p.id === editingId ? updated : p)));
            cancelEdit();
        } catch (e) {
            console.error(e);
            setError('Network error');
        } finally {
            setLoading(false);
        }
    };

    const archiveFaculty = async (id) => {
        try {
            await fetch(`/api/faculties/${id}`, { method: 'DELETE' });
            // Update stats after archiving faculty
            fetchStats();
        } catch (_) {}
        setFaculties(prev => prev.filter(p => p.id !== id));
    };

    const user = (() => {
        try { return JSON.parse(localStorage.getItem('currentUser')) || null; } catch (_) { return null; }
    })();

    const displayName = user ? `${user.first_name} ${user.last_name}` : 'Guest';

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <div className="brand">CONNETICUT<br/>UNIVERSITY</div>
                <nav className="nav">
                    <Link to="/welcome"><span className="nav-icon">📊</span> Dashboard</Link>
                    <Link to="/student"><span className="nav-icon">🎓</span> Student</Link>
                    <Link to="/faculty" className="active"><span className="nav-icon">👨‍🏫</span> Faculty</Link>
                    <Link to="/reports"><span className="nav-icon">📄</span> Reports</Link>
                    <Link to="/archive"><span className="nav-icon">📦</span> Archive</Link>
                    <Link to="/system-settings"><span className="nav-icon">⚙️</span> System Settings</Link>
                    <Link to="/profile-settings"><span className="nav-icon">👤</span> Profile Settings</Link>
                </nav>
            </aside>

            <main className="content">
                <div className="topbar">
                    <div className="title">FACULTY TAB</div>
                    <Link to="/profile-settings" className="user-pill">{displayName}</Link>
                </div>

                <section className="stats">
                    <div className="card">
                        <div>
                            <div className="label">Total number of Faculty</div>
                            <div className="value">{stats.faculties.toLocaleString()}</div>
                        </div>
                    </div>
                    <div className="card">
                        <div>
                            <div className="label">Total number of Students</div>
                            <div className="value">{stats.students.toLocaleString()}</div>
                        </div>
                    </div>
                    <div className="card">
                        <div>
                            <div className="label">Total number of Department</div>
                            <div className="value">{stats.departments.toLocaleString()}</div>
                        </div>
                    </div>
                </section>

            <div className="filter-bar">
                <input
                    placeholder="Search name or ID"
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    className="filter-search"
                />
                <select value={filters.department} onChange={(e) => setFilters({ ...filters, department: e.target.value })} className="form-select">
                    <option value="">Department</option>
                    {deptList.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                </select>
            </div>

            {error ? <div className="error-message" style={{ marginBottom: 10 }}>{error}</div> : null}

            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr className="table-header">
                            <th>Faculty ID</th>
                            <th>Name</th>
                            <th>Sex</th>
                            <th>Email</th>
                            <th>Department</th>
                            <th>Action</th> {/* Bring back actions */}
                        </tr>
                    </thead>
                    <tbody>
                        {faculties.map(f => (
                            <tr key={f.id} className="table-row">
                                <td>{editingId === f.id ? (
                                    <input value={editValues.faculty_id || ''} onChange={(e) => setEditValues({ ...editValues, faculty_id: e.target.value })} className="table-edit-input" />
                                ) : f.faculty_id}</td>
                                <td>{editingId === f.id ? (
                                    <input value={editValues.name || ''} onChange={(e) => setEditValues({ ...editValues, name: e.target.value })} className="table-edit-input" />
                                ) : f.name}</td>
                                <td>{editingId === f.id ? (
                                    <select value={editValues.gender || ''} onChange={(e) => setEditValues({ ...editValues, gender: e.target.value })} className="table-edit-input">
                                        <option value="">Select</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                ) : f.gender}</td>
                                <td>{editingId === f.id ? (
                                    <input value={editValues.email || ''} onChange={(e) => setEditValues({ ...editValues, email: e.target.value })} className="table-edit-input" />
                                ) : f.email}</td>
                                <td>{editingId === f.id ? (
                                    <input value={editValues.department || ''} onChange={(e) => setEditValues({ ...editValues, department: e.target.value })} className="table-edit-input" />
                                ) : f.department}</td>
                                <td className="table-cell-nowrap">
                                    {/* Keep only Edit + Archive here */}
                                    {editingId === f.id ? (
                                        <>
                                            <button onClick={saveEdit} disabled={loading} className="table-action-btn">Save</button>
                                            <button onClick={cancelEdit} className="table-action-btn table-action-btn-cancel">Cancel</button>
                                        </>
                                    ) : (
                                        <>
                                            <button onClick={() => startEdit(f)} className="table-action-btn">Edit</button>
                                            <button onClick={() => archiveFaculty(f.id)} className="btn-archive">Archive</button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {faculties.length === 0 && (
                            <tr><td colSpan="6" className="table-empty">{loading ? 'Loading…' : 'No faculty members'}</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="form-container">
                <h3 className="form-title">Add New Faculty</h3>
                <div className="form-grid">
                    <div className="form-field">
                        <label className="form-label">Faculty Name</label>
                        <input value={newFaculty.name} onChange={(e) => setNewFaculty({ ...newFaculty, name: e.target.value })} className="form-input" required />
                    </div>
                    <div className="form-field">
                        <label className="form-label">Faculty ID</label>
                        <input value={newFaculty.faculty_id} onChange={(e) => setNewFaculty({ ...newFaculty, faculty_id: e.target.value })} className="form-input" required />
                    </div>
                    <div className="form-field">
                        <label className="form-label">Email</label>
                        <input type="email" value={newFaculty.email} onChange={(e) => setNewFaculty({ ...newFaculty, email: e.target.value })} className="form-input" required />
                    </div>
                    <div className="form-field">
                        <label className="form-label">Phone Number</label>
                        <input type="tel" value={newFaculty.phone} onChange={(e) => setNewFaculty({ ...newFaculty, phone: e.target.value })} className="form-input" required />
                    </div>
                    <div className="form-field">
                        <label className="form-label">Gender</label>
                        <select value={newFaculty.gender} onChange={(e) => setNewFaculty({ ...newFaculty, gender: e.target.value })} className="form-select" required>
                            <option value="">Select gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                        </select>
                    </div>
                    <div className="form-field">
                        <label className="form-label">Date of Birth</label>
                        <div className="dob-group">
                            {/* Month dropdown uses words for readability; value stays 1..12 */}
                            <select
                                value={dob.month}
                                onChange={(e) => {
                                    const v = e.target.value;
                                    setDob({ ...dob, month: v });
                                    const date = (dob.year && v && dob.day)
                                        ? `${dob.year}-${String(v).padStart(2, '0')}-${String(dob.day).padStart(2, '0')}`
                                        : '';
                                    setNewFaculty({ ...newFaculty, date_of_birth: date });
                                }}
                                className="dob-select"
                            >
                                <option value="">Month</option>
                                {['January','February','March','April','May','June','July','August','September','October','November','December'].map((label, idx) => {
                                    const value = String(idx + 1);
                                    return <option key={value} value={value}>{label}</option>;
                                })}
                            </select>
                            <select
                                value={dob.day}
                                onChange={(e) => {
                                    const v = e.target.value;
                                    setDob({ ...dob, day: v });
                                    const date = (dob.year && dob.month && v)
                                        ? `${dob.year}-${String(dob.month).padStart(2, '0')}-${String(v).padStart(2, '0')}`
                                        : '';
                                    setNewFaculty({ ...newFaculty, date_of_birth: date });
                                }}
                                className="dob-select"
                            >
                                <option value="">Day</option>
                                {Array.from({ length: 31 }, (_, i) => i + 1).map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                            <select
                                value={dob.year}
                                onChange={(e) => {
                                    const v = e.target.value;
                                    setDob({ ...dob, year: v });
                                    const date = (v && dob.month && dob.day)
                                        ? `${v}-${String(dob.month).padStart(2, '0')}-${String(dob.day).padStart(2, '0')}`
                                        : '';
                                    setNewFaculty({ ...newFaculty, date_of_birth: date });
                                }}
                                className="dob-select"
                            >
                                <option value="">Year</option>
                                {Array.from({ length: 70 }, (_, i) => new Date().getFullYear() - i - 10).map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="form-field">
                        <label className="form-label">Home Address</label>
                        <input value={newFaculty.home_address} onChange={(e) => setNewFaculty({ ...newFaculty, home_address: e.target.value })} className="form-input" required />
                    </div>
                    <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                        <label className="form-label">Department</label>
                        <select value={newFaculty.department} onChange={(e) => setNewFaculty({ ...newFaculty, department: e.target.value })} className="form-select" required>
                            <option value="">Select department</option>
                            {deptList.map(d => <option key={d.id} value={String(d.name)}>{d.name}</option>)}
                        </select>
                    </div>
                </div>
                <div className="form-button-container">
                    <button onClick={createFaculty} disabled={loading} className="btn-primary">
                        {loading ? 'Creating...' : 'Create Faculty'}
                    </button>
                </div>
            </div>
            </main>
        </div>
    );
}

export default Faculty;