// Imports React library and hooks (useEffect, useState)
// React is a JavaScript library for building user interfaces
// useEffect: Runs code when component mounts or when dependencies change
// useState: Manages component state (data that can change)
import React, { useEffect, useState } from 'react';
// Imports React Router Link component for navigation
// Link: Creates clickable links that navigate between pages without page reload
import { Link } from 'react-router-dom';
// Imports authentication utility functions
// canEdit: Checks if current user is admin (only admins can edit/add/delete)
// canEditRecord: Checks if current user can edit a specific record (admin or own record)
// canAddSelf: Checks if current user can add themselves (students/faculty)
// canAddSelfAsFaculty: Checks if current user can add themselves as a faculty (only faculty)
// getUserEmail: Gets the current user's email
// isOwnRecord: Checks if a record belongs to the current user
import { canEdit, canEditRecord, canAddSelf, canAddSelfAsFaculty, getUserEmail, isOwnRecord } from '../utils/auth';

// Faculty Component
// This component displays a list of faculty members
// Admins can add/edit/archive any faculty
// Faculty can add themselves (if they don't have a record) and edit only their own record
// Students can only view (read) the faculty list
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
    
    // Pre-fill form fields when faculty is adding themselves
    // Auto-fills email, first name, and last name from their signup account
    useEffect(() => {
        // If user is a faculty and can add themselves, pre-fill their information
        // SECURITY: Only faculty can add themselves as faculty - students cannot
        if (canAddSelfAsFaculty() && !canEdit()) {
            // Gets the current user from localStorage (signup account information)
            const currentUser = (() => {
                try {
                    return JSON.parse(localStorage.getItem('currentUser')) || null;
                } catch (_) {
                    return null;
                }
            })();
            
            if (currentUser) {
                // Pre-fills email from signup account
                const userEmail = currentUser.email;
                // Pre-fills name by combining first_name and last_name from signup account
                const fullName = `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim();
                
                // Only pre-fill if fields are empty (don't overwrite user input)
                setNewFaculty(prev => ({
                    ...prev,
                    email: prev.email || userEmail || '',  // Pre-fill email if empty
                    name: prev.name || fullName || ''      // Pre-fill name if empty
                }));
            }
        }
    }, [faculties]); // Re-run when faculties list changes

    const createFaculty = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            // Prepares the data to send to the API
            // If user is not admin, remove faculty_id (admin will assign it later)
            const facultyData = { ...newFaculty };
            if (!canEdit()) {
                // Faculty cannot set their own Faculty ID - remove it from the request
                // Admin will assign the Faculty ID after enrollment
                delete facultyData.faculty_id;
            }
            
            // Sends POST request to create a new faculty record
            const res = await fetch('/api/faculties', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(facultyData)  // Sends data without faculty_id for non-admins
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
                    <Link to="/welcome"><span className="nav-icon">📊</span> Dashboard</Link>
                    <Link to="/student"><span className="nav-icon">🎓</span> Student</Link>
                    <Link to="/faculty" className="active"><span className="nav-icon">👨‍🏫</span> Faculty</Link>
                    {/* Reports link - only visible to admins */}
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
                                        /* Show Edit button if user is admin OR if it's their own record */
                                        /* Show Archive button only if user is admin */
                                        canEditRecord(f) ? (
                                            <>
                                                <button onClick={() => startEdit(f)} className="table-action-btn">Edit</button>
                                                {/* Only admins can archive records */}
                                                {canEdit() && (
                                                    <button onClick={() => archiveFaculty(f.id)} className="btn-archive">Archive</button>
                                                )}
                                            </>
                                        ) : (
                                            /* Non-admins see "View Only" text for other records */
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
                    {/* Faculty ID field - only shown for admins */}
                    {/* Faculty cannot set their own Faculty ID - it will be assigned by admin */}
                    {canEdit() && (
                        <div className="form-field">
                            <label className="form-label">Faculty ID</label>
                            {/* Admins can enter Faculty ID when creating a faculty */}
                            <input 
                                value={newFaculty.faculty_id} 
                                onChange={(e) => setNewFaculty({ ...newFaculty, faculty_id: e.target.value })} 
                                className="form-input" 
                                required 
                                placeholder="Enter Faculty ID (e.g., FAC001)"
                            />
                        </div>
                    )}
                    {/* Note for faculty about ID assignment - shown when they're enrolling themselves */}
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
                {/* Show Create Faculty button if user is admin OR if faculty can add themselves */}
                {/* SECURITY: Only faculty can add themselves as faculty - students cannot */}
                {/* Check if current user already has a faculty record */}
                {(() => {
                    const userEmail = getUserEmail();
                    const hasOwnRecord = userEmail && faculties.some(f => f.email === userEmail);
                    // Only admins can add anyone, or faculty can add themselves (if they don't have a record)
                    // Students cannot add themselves as faculty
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