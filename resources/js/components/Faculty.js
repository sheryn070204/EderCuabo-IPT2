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
        home_address: '',
        department: ''
    });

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
            setNewFaculty({ name: '', faculty_id: '', email: '', phone: '', gender: '', home_address: '', department: '' });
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
                    <Link to="/welcome">Dashboard</Link>
                    <Link to="/student">Student</Link>
                    <Link to="/faculty" className="active">Faculty</Link>
                    <Link to="/archive">Archive</Link>
                    <Link to="/reports">Reports</Link>
                    <Link to="/system-settings">System Settings</Link>
                    <Link to="/profile-settings">Profile Settings</Link>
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

            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                <input
                    placeholder="Search name or ID"
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    style={{ flex: 1, padding: 8 }}
                />
                <select value={filters.department} onChange={(e) => setFilters({ ...filters, department: e.target.value })}>
                    <option value="">Department</option>
                    {deptList.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                </select>
            </div>

            {error ? <div style={{ color: 'red', marginBottom: 10 }}>{error}</div> : null}

            <div style={{ overflowX: 'auto', marginBottom: 16 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', background: '#f3f4f6' }}>
                            <th style={{ padding: 8 }}>Faculty ID</th>
                            <th style={{ padding: 8 }}>Name</th>
                            <th style={{ padding: 8 }}>Email</th>
                            <th style={{ padding: 8 }}>Phone</th>
                            <th style={{ padding: 8 }}>Gender</th>
                            <th style={{ padding: 8 }}>Home Address</th>
                            <th style={{ padding: 8 }}>Department</th>
                            <th style={{ padding: 8 }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {faculties.map(f => (
                            <tr key={f.id} style={{ borderTop: '1px solid #e5e7eb' }}>
                                <td style={{ padding: 8 }}>{editingId === f.id ? (
                                    <input value={editValues.faculty_id || ''} onChange={(e) => setEditValues({ ...editValues, faculty_id: e.target.value })} style={{ width: '100%', padding: 4 }} />
                                ) : f.faculty_id}</td>
                                <td style={{ padding: 8 }}>{editingId === f.id ? (
                                    <input value={editValues.name || ''} onChange={(e) => setEditValues({ ...editValues, name: e.target.value })} style={{ width: '100%', padding: 4 }} />
                                ) : f.name}</td>
                                <td style={{ padding: 8 }}>{editingId === f.id ? (
                                    <input value={editValues.email || ''} onChange={(e) => setEditValues({ ...editValues, email: e.target.value })} style={{ width: '100%', padding: 4 }} />
                                ) : f.email}</td>
                                <td style={{ padding: 8 }}>{editingId === f.id ? (
                                    <input value={editValues.phone || ''} onChange={(e) => setEditValues({ ...editValues, phone: e.target.value })} style={{ width: '100%', padding: 4 }} />
                                ) : f.phone}</td>
                                <td style={{ padding: 8 }}>{editingId === f.id ? (
                                    <select value={editValues.gender || ''} onChange={(e) => setEditValues({ ...editValues, gender: e.target.value })} style={{ width: '100%', padding: 4 }}>
                                        <option value="">Select</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                ) : f.gender}</td>
                                <td style={{ padding: 8 }}>{editingId === f.id ? (
                                    <input value={editValues.home_address || ''} onChange={(e) => setEditValues({ ...editValues, home_address: e.target.value })} style={{ width: '100%', padding: 4 }} />
                                ) : f.home_address}</td>
                                <td style={{ padding: 8 }}>{editingId === f.id ? (
                                    <input value={editValues.department || ''} onChange={(e) => setEditValues({ ...editValues, department: e.target.value })} style={{ width: '100%', padding: 4 }} />
                                ) : f.department}</td>
                                <td style={{ padding: 8, whiteSpace: 'nowrap' }}>
                                    {editingId === f.id ? (
                                        <>
                                            <button onClick={saveEdit} disabled={loading} style={{ marginRight: 6 }}>Save</button>
                                            <button onClick={cancelEdit}>Cancel</button>
                                        </>
                                    ) : (
                                        <>
                                            <button onClick={() => startEdit(f)} style={{ marginRight: 6 }}>Edit</button>
                                            <button onClick={() => archiveFaculty(f.id)} style={{ background: '#dc2626', color: 'white' }}>Archive</button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {faculties.length === 0 && (
                            <tr><td colSpan="8" style={{ padding: 12, textAlign: 'center' }}>{loading ? 'Loading…' : 'No faculty members'}</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div style={{ background: '#fff', padding: 16, border: '1px solid #e5e7eb', borderRadius: 8 }}>
                <h3 style={{ marginBottom: 16 }}>Add New Faculty</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Faculty Name</label>
                        <input value={newFaculty.name} onChange={(e) => setNewFaculty({ ...newFaculty, name: e.target.value })} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 4 }} required />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Faculty ID</label>
                        <input value={newFaculty.faculty_id} onChange={(e) => setNewFaculty({ ...newFaculty, faculty_id: e.target.value })} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 4 }} required />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Email</label>
                        <input type="email" value={newFaculty.email} onChange={(e) => setNewFaculty({ ...newFaculty, email: e.target.value })} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 4 }} required />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Phone Number</label>
                        <input type="tel" value={newFaculty.phone} onChange={(e) => setNewFaculty({ ...newFaculty, phone: e.target.value })} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 4 }} required />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Gender</label>
                        <select value={newFaculty.gender} onChange={(e) => setNewFaculty({ ...newFaculty, gender: e.target.value })} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 4 }} required>
                            <option value="">Select gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Home Address</label>
                        <input value={newFaculty.home_address} onChange={(e) => setNewFaculty({ ...newFaculty, home_address: e.target.value })} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 4 }} required />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Department</label>
                        <select value={newFaculty.department} onChange={(e) => setNewFaculty({ ...newFaculty, department: e.target.value })} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 4 }} required>
                            <option value="">Select department</option>
                            {deptList.map(d => <option key={d.id} value={String(d.name)}>{d.name}</option>)}
                        </select>
                    </div>
                </div>
                <div style={{ textAlign: 'right', marginTop: 16 }}>
                    <button onClick={createFaculty} disabled={loading} style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 500 }}>
                        {loading ? 'Creating...' : 'Create Faculty'}
                    </button>
                </div>
            </div>
            </main>
        </div>
    );
}

export default Faculty;