// Imports React library and hooks (useEffect, useState)
// React is a JavaScript library for building user interfaces
// useEffect: Runs code when component mounts or when dependencies change
// useState: Manages component state (data that can change)
import React, { useEffect, useState } from 'react';
// Imports React Router Link component for navigation
// Link: Creates clickable links that navigate between pages without page reload
import { Link } from 'react-router-dom';
// Imports authentication utility function
// canEdit: Checks if current user is admin (only admins can edit system settings)
import { canEdit, isAdmin } from '../utils/auth';

// SystemSettings Component
// This component allows admins to manage departments and courses
// SECURITY: Only admins can access and edit system settings
// Students and faculty cannot access this page
function SystemSettings() {
    const [departments, setDepartments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [selectedDeptId, setSelectedDeptId] = useState('');
    const [newDept, setNewDept] = useState('');
    const [newCourse, setNewCourse] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [editingDept, setEditingDept] = useState(null);
    const [editingCourse, setEditingCourse] = useState(null);
    const [editValues, setEditValues] = useState({});

    const loadDepartments = async () => {
        const res = await fetch('/api/departments');
        const data = await res.json();
        setDepartments(data);
    };
    
    const loadCourses = async (deptId = '') => {
        const qs = deptId ? `?department_id=${deptId}` : '';
        const res = await fetch('/api/courses' + qs);
        const data = await res.json();
        setCourses(data);
    };

    useEffect(() => { loadDepartments(); }, []);
    useEffect(() => { loadCourses(selectedDeptId); }, [selectedDeptId]);

    const addDepartment = async () => {
        if (!newDept.trim()) return;
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/departments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newDept.trim() })
            });
            
            const text = await res.text();
            const data = text ? JSON.parse(text) : null;
            
            if (!res.ok) throw new Error((data && data.message) || 'Failed to add department');
            
            setNewDept('');
            await loadDepartments();
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    const updateDepartment = async (id, name) => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`/api/departments/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            });
            
            const text = await res.text();
            const data = text ? JSON.parse(text) : null;
            
            if (!res.ok) {
                throw new Error((data && data.message) || 'Update failed');
            }
            
            await loadDepartments();
            setEditingDept(null);
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    const addCourse = async () => {
        if (!newCourse.trim() || !selectedDeptId) return;
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/courses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    department_id: Number(selectedDeptId),
                    name: newCourse.trim()
                })
            });
            
            // FIX: Handle response safely
            const text = await res.text();
            const data = text ? JSON.parse(text) : null;
            
            if (!res.ok) {
                throw new Error((data && data.message) || 'Failed to add course');
            }
            
            setNewCourse('');
            await loadCourses(selectedDeptId);
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    const updateCourse = async (id, name) => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`/api/courses/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            });
            
            const text = await res.text();
            const data = text ? JSON.parse(text) : null;
            
            if (!res.ok) {
                throw new Error((data && data.message) || 'Update failed');
            }
            
            await loadCourses(selectedDeptId);
            setEditingCourse(null);
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    // Gets the current user from localStorage
    const user = (() => {
        try { return JSON.parse(localStorage.getItem('currentUser')) || null; } catch (_) { return null; }
    })();

    // Creates display name from user's first and last name
    const displayName = user ? `${user.first_name} ${user.last_name}` : 'Guest';
    
    // SECURITY: Check if user is admin - only admins can access system settings
    // If user is not admin, show access denied message
    if (!isAdmin()) {
        return (
            <div className="dashboard">
                <aside className="sidebar">
                    <div className="brand">CONNETICUT<br/>UNIVERSITY</div>
                    <nav className="nav">
                        <Link to="/welcome"><span className="nav-icon">📊</span> Dashboard</Link>
                        <Link to="/student"><span className="nav-icon">🎓</span> Student</Link>
                        <Link to="/faculty"><span className="nav-icon">👨‍🏫</span> Faculty</Link>
                        {/* Reports link - only visible to admins */}
                        {isAdmin() && <Link to="/reports"><span className="nav-icon">📄</span> Reports</Link>}
                        <Link to="/system-settings" className="active"><span className="nav-icon">⚙️</span> System Settings</Link>
                        <Link to="/profile-settings"><span className="nav-icon">👤</span> Profile Settings</Link>
                    </nav>
                </aside>
                <main className="content">
                    <div className="topbar">
                        <div className="title">SYSTEM SETTINGS</div>
                        <Link to="/profile-settings" className="user-pill">{displayName}</Link>
                    </div>
                    <div style={{ padding: '40px', textAlign: 'center' }}>
                        <h2 style={{ color: '#d32f2f', marginBottom: '20px' }}>Access Denied</h2>
                        <p style={{ fontSize: '18px', color: '#666' }}>
                            Only administrators can access System Settings.
                        </p>
                        <p style={{ fontSize: '14px', color: '#999', marginTop: '10px' }}>
                            Please contact an administrator if you need to make changes.
                        </p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <div className="brand">CONNETICUT<br/>UNIVERSITY</div>
                <nav className="nav">
                    <Link to="/welcome"><span className="nav-icon">📊</span> Dashboard</Link>
                    <Link to="/student"><span className="nav-icon">🎓</span> Student</Link>
                    <Link to="/faculty"><span className="nav-icon">👨‍🏫</span> Faculty</Link>
                    <Link to="/reports"><span className="nav-icon">📄</span> Reports</Link>
                    <Link to="/system-settings" className="active"><span className="nav-icon">⚙️</span> System Settings</Link>
                    <Link to="/profile-settings"><span className="nav-icon">👤</span> Profile Settings</Link>
                </nav>
            </aside>

            <main className="content">
                <div className="topbar">
                    <div className="title">SYSTEM SETTINGS</div>
                    <Link to="/profile-settings" className="user-pill">{displayName}</Link>
                </div>

            {error ? <div className="error-message" style={{ marginBottom: 10 }}>{error}</div> : null}

            <section className="panel settings-panel">
                <div className="panel-title settings-panel-title">Departments</div>
                <div className="settings-input-group">
                    <input placeholder="Add department" value={newDept} onChange={(e) => setNewDept(e.target.value)} className="settings-input" />
                    <button onClick={addDepartment} disabled={loading} className="btn-primary">Add Department</button>
                </div>
                <table className="table">
                    <thead>
                        <tr className="table-header">
                            <th>Department Name</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {departments.map(d => (
                            <tr key={d.id} className="table-row">
                                <td>
                                    {editingDept === d.id ? (
                                        <input 
                                            value={editValues.name || d.name} 
                                            onChange={(e) => setEditValues({ ...editValues, name: e.target.value })} 
                                            className="table-edit-input" 
                                        />
                                    ) : (
                                        d.name
                                    )}
                                </td>
                                <td className="table-cell-center">
                                    {editingDept === d.id ? (
                                        <>
                                            <button onClick={() => updateDepartment(d.id, editValues.name)} disabled={loading} className="table-action-btn">Save</button>
                                            <button onClick={() => { setEditingDept(null); setEditValues({}); }} className="table-action-btn table-action-btn-cancel">Cancel</button>
                                        </>
                                    ) : (
                                        <button onClick={() => { setEditingDept(d.id); setEditValues({ name: d.name }); }} className="table-action-btn">Edit</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            <section className="panel settings-panel">
                <div className="panel-title settings-panel-title">Courses</div>
                <div className="settings-input-group">
                    <select value={selectedDeptId} onChange={(e) => setSelectedDeptId(e.target.value)} className="form-select">
                        <option value="">Select department</option>
                        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                    <input placeholder="Add course" value={newCourse} onChange={(e) => setNewCourse(e.target.value)} className="settings-input" />
                    <button onClick={addCourse} disabled={loading || !selectedDeptId} className="btn-primary">Add Course</button>
                </div>
                <table className="table">
                    <thead>
                        <tr className="table-header">
                            <th>Course Name</th>
                            <th>Department</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {courses.map(c => (
                            <tr key={c.id} className="table-row">
                                <td>
                                    {editingCourse === c.id ? (
                                        <input 
                                            value={editValues.name || c.name} 
                                            onChange={(e) => setEditValues({ ...editValues, name: e.target.value })} 
                                            className="table-edit-input" 
                                        />
                                    ) : (
                                        c.name
                                    )}
                                </td>
                                <td>{c.department ? c.department.name : ''}</td>
                                <td className="table-cell-center">
                                    {editingCourse === c.id ? (
                                        <>
                                            <button onClick={() => updateCourse(c.id, editValues.name)} disabled={loading} className="table-action-btn">Save</button>
                                            <button onClick={() => { setEditingCourse(null); setEditValues({}); }} className="table-action-btn table-action-btn-cancel">Cancel</button>
                                        </>
                                    ) : (
                                        <button onClick={() => { setEditingCourse(c.id); setEditValues({ name: c.name }); }} className="table-action-btn">Edit</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
            </main>
        </div>
    );
}

export default SystemSettings;