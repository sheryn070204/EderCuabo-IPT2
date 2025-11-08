import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { canEdit, canEditRecord, canAddSelfAsFaculty, getUserEmail } from '../utils/auth';

// ========================================
// FACULTY TAB - FOR ALL USERS
// ========================================
// ADMIN: Can add/edit/archive any faculty
// FACULTY: Can enroll themselves and edit only their own record
// STUDENT: Can only view (read-only)
function Faculty() {
    const [faculties, setFaculties] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [filters, setFilters] = useState({ department: '', search: '' });
    const [deptList, setDeptList] = useState([]);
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

    // Load departments when page loads
    useEffect(() => {
        (async () => {
            try {
                const d = await fetch('/api/departments').then(r => r.json());
                setDeptList(d);
            } catch (_) {}
        })();
    }, []);

    // Load stats (student count, faculty count, etc.)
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

    // Load list of all faculty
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
                setError(`Failed to load faculties: ${res.status}`);
                return;
            }
            setFaculties(data);
        } catch (e) {
            setError('Network error loading faculties');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchFaculties(); }, []);
    useEffect(() => { fetchFaculties(); }, [filters.department, filters.search]);
    
    // ========================================
    // AUTO-FILL EMAIL AND NAME FOR FACULTY
    // ========================================
    // What it does: When faculty enrolls themselves, auto-fills email and name from their signup account
    // Who can use: Only faculty (not students, not admins)
    useEffect(() => {
        // Check if user is faculty (not admin)
        if (canAddSelfAsFaculty() && !canEdit()) {
            // Get user data from browser storage
            const currentUser = (() => {
                try {
                    return JSON.parse(localStorage.getItem('currentUser')) || null;
                } catch (_) {
                    return null;
                }
            })();
            
            if (currentUser) {
                const userEmail = currentUser.email;
                const fullName = `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim();
                
                // Auto-fill email and name (only if fields are empty)
                setNewFaculty(prev => ({
                    ...prev,
                    email: prev.email || userEmail || '',
                    name: prev.name || fullName || ''
                }));
            }
        }
    }, [faculties]);

    // ========================================
    // CREATE FACULTY RECORD
    // ========================================
    // ADMIN: Can create faculty with Faculty ID
    // FACULTY: Can enroll themselves (without Faculty ID - admin assigns it later)
    const createFaculty = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const facultyData = { ...newFaculty };
            
            // If user is NOT admin, remove faculty_id (admin will assign it later)
            if (!canEdit()) {
                delete facultyData.faculty_id;  // Faculty cannot set their own ID
            }
            
            // Send data to backend to create faculty record
            const res = await fetch('/api/faculties', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(facultyData)
            });
            const text = await res.text();
            const data = text ? JSON.parse(text) : null;
            if (!res.ok) {
                setError((data && data.message) || 'Create failed');
                return;
            }
            if (data && data.data) {
                setFaculties(prev => [data.data, ...prev]);
                fetchStats();  // Update stats
            }
            // Clear form
            setNewFaculty({ name: '', faculty_id: '', email: '', phone: '', gender: '', home_address: '', department: '' });
        } catch (e) {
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
                    {/* ADMIN ONLY: Reports link */}
                    {canEdit() && <Link to="/reports"><span className="nav-icon">📄</span> Reports</Link>}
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
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Gender</th>
                            <th>Home Address</th>
                            <th>Department</th>
                            <th>Action</th>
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
                                    <input value={editValues.email || ''} onChange={(e) => setEditValues({ ...editValues, email: e.target.value })} className="table-edit-input" />
                                ) : f.email}</td>
                                <td>{editingId === f.id ? (
                                    <input value={editValues.phone || ''} onChange={(e) => setEditValues({ ...editValues, phone: e.target.value })} className="table-edit-input" />
                                ) : f.phone}</td>
                                <td>{editingId === f.id ? (
                                    <select value={editValues.gender || ''} onChange={(e) => setEditValues({ ...editValues, gender: e.target.value })} className="table-edit-input">
                                        <option value="">Select</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                ) : f.gender}</td>
                                <td>{editingId === f.id ? (
                                    <input value={editValues.home_address || ''} onChange={(e) => setEditValues({ ...editValues, home_address: e.target.value })} className="table-edit-input" />
                                ) : f.home_address}</td>
                                <td>{editingId === f.id ? (
                                    <input value={editValues.department || ''} onChange={(e) => setEditValues({ ...editValues, department: e.target.value })} className="table-edit-input" />
                                ) : f.department}</td>
                                <td className="table-cell-nowrap">
                                    {editingId === f.id ? (
                                        <>
                                            <button onClick={saveEdit} disabled={loading} className="table-action-btn">Save</button>
                                            <button onClick={cancelEdit} className="table-action-btn table-action-btn-cancel">Cancel</button>
                                        </>
                                    ) : (
                                        // ========================================
                                        // EDIT BUTTON LOGIC
                                        // ========================================
                                        // ADMIN: Can edit any faculty → Shows "Edit" and "Archive"
                                        // FACULTY: Can edit only their own record → Shows "Edit"
                                        // OTHERS: Cannot edit → Shows "View Only"
                                        canEditRecord(f) ? (
                                            <>
                                                <button onClick={() => startEdit(f)} className="table-action-btn">Edit</button>
                                                {/* ADMIN ONLY: Archive button */}
                                                {canEdit() && (
                                                    <button onClick={() => archiveFaculty(f.id)} className="btn-archive">Archive</button>
                                                )}
                                            </>
                                        ) : (
                                            <span className="text-muted">View Only</span>
                                        )
                                    )}
                                </td>
                            </tr>
                        ))}
                        {faculties.length === 0 && (
                            <tr><td colSpan="8" className="table-empty">{loading ? 'Loading…' : 'No faculty members'}</td></tr>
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
                    {/* ======================================== */}
                    {/* FACULTY ID FIELD - ADMIN ONLY */}
                    {/* ======================================== */}
                    {/* ADMIN: Can see and enter Faculty ID */}
                    {canEdit() && (
                        <div className="form-field">
                            <label className="form-label">Faculty ID</label>
                            <input 
                                value={newFaculty.faculty_id} 
                                onChange={(e) => setNewFaculty({ ...newFaculty, faculty_id: e.target.value })} 
                                className="form-input" 
                                required 
                                placeholder="Enter Faculty ID (e.g., FAC001)"
                            />
                        </div>
                    )}
                    {/* FACULTY: Cannot see Faculty ID field - shows note instead */}
                    {!canEdit() && (
                        <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                            <p style={{ fontSize: '13px', color: '#1976d2', marginTop: '10px', padding: '10px', backgroundColor: '#e3f2fd', borderRadius: '4px', fontStyle: 'italic' }}>
                                <strong>Note:</strong> Your Faculty ID will be assigned by an administrator after enrollment. You don't need to provide it.
                            </p>
                        </div>
                    )}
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
                {/* ======================================== */}
                {/* CREATE/ENROLL BUTTON */}
                {/* ======================================== */}
                {/* ADMIN: Shows "Create Faculty" button (can create any faculty) */}
                {/* FACULTY: Shows "Enroll Myself" button (only if they don't have a record yet) */}
                {/* STUDENT: Cannot see button (cannot enroll as faculty) */}
                {(() => {
                    const userEmail = getUserEmail();
                    const hasOwnRecord = userEmail && faculties.some(f => f.email === userEmail);
                    // ADMIN can add anyone, or FACULTY can add themselves (if no record yet)
                    const canAdd = canEdit() || (canAddSelfAsFaculty() && !hasOwnRecord);
                    
                    return canAdd && (
                        <div className="form-button-container">
                            <button onClick={createFaculty} disabled={loading} className="btn-primary">
                                {loading ? 'Creating...' : canEdit() ? 'Create Faculty' : 'Enroll Myself'}
                            </button>
                        </div>
                    );
                })()}
            </div>
            </main>
        </div>
    );
}

export default Faculty;