import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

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
                    <Link to="/faculty">Faculty</Link>
                    <a href="#">Archive</a>
                    <Link to="/system-settings" className="active">System Settings</Link>
                    <Link to="/profile-settings">Profile Settings</Link>
                </nav>
            </aside>

            <main className="content">
                <div className="topbar">
                    <div className="title">SYSTEM SETTINGS</div>
                    <Link to="/profile-settings" className="user-pill">{displayName}</Link>
                </div>

            {error ? <div style={{ color: 'red', marginBottom: 10 }}>{error}</div> : null}

            <section className="panel" style={{ background: '#fff', padding: 16, border: '1px solid #e5e7eb', borderRadius: 8, marginBottom: 20 }}>
                <div className="panel-title" style={{ fontWeight: 800, marginBottom: 10 }}>Departments</div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                    <input placeholder="Add department" value={newDept} onChange={(e) => setNewDept(e.target.value)} style={{ padding: 8, flex: 1 }} />
                    <button onClick={addDepartment} disabled={loading}>Add Department</button>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: '#f3f4f6' }}>
                            <th style={{ textAlign: 'left', padding: 8 }}>Department Name</th>
                            <th style={{ padding: 8 }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {departments.map(d => (
                            <tr key={d.id} style={{ borderTop: '1px solid #e5e7eb' }}>
                                <td style={{ padding: 8 }}>
                                    {editingDept === d.id ? (
                                        <input 
                                            value={editValues.name || d.name} 
                                            onChange={(e) => setEditValues({ ...editValues, name: e.target.value })} 
                                            style={{ width: '100%', padding: 6 }} 
                                        />
                                    ) : (
                                        d.name
                                    )}
                                </td>
                                <td style={{ padding: 8, textAlign: 'center' }}>
                                    {editingDept === d.id ? (
                                        <>
                                            <button onClick={() => updateDepartment(d.id, editValues.name)} disabled={loading} style={{ marginRight: 6, padding: '4px 8px' }}>Save</button>
                                            <button onClick={() => { setEditingDept(null); setEditValues({}); }} style={{ padding: '4px 8px' }}>Cancel</button>
                                        </>
                                    ) : (
                                        <button onClick={() => { setEditingDept(d.id); setEditValues({ name: d.name }); }} style={{ padding: '4px 8px' }}>Edit</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            <section className="panel" style={{ background: '#fff', padding: 16, border: '1px solid #e5e7eb', borderRadius: 8 }}>
                <div className="panel-title" style={{ fontWeight: 800, marginBottom: 10 }}>Courses</div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center' }}>
                    <select value={selectedDeptId} onChange={(e) => setSelectedDeptId(e.target.value)}>
                        <option value="">Select department</option>
                        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                    <input placeholder="Add course" value={newCourse} onChange={(e) => setNewCourse(e.target.value)} style={{ padding: 8, flex: 1 }} />
                    <button onClick={addCourse} disabled={loading || !selectedDeptId}>Add Course</button>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: '#f3f4f6' }}>
                            <th style={{ textAlign: 'left', padding: 8 }}>Course Name</th>
                            <th style={{ textAlign: 'left', padding: 8 }}>Department</th>
                            <th style={{ padding: 8 }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {courses.map(c => (
                            <tr key={c.id} style={{ borderTop: '1px solid #e5e7eb' }}>
                                <td style={{ padding: 8 }}>
                                    {editingCourse === c.id ? (
                                        <input 
                                            value={editValues.name || c.name} 
                                            onChange={(e) => setEditValues({ ...editValues, name: e.target.value })} 
                                            style={{ width: '100%', padding: 6 }} 
                                        />
                                    ) : (
                                        c.name
                                    )}
                                </td>
                                <td style={{ padding: 8 }}>{c.department ? c.department.name : ''}</td>
                                <td style={{ padding: 8, textAlign: 'center' }}>
                                    {editingCourse === c.id ? (
                                        <>
                                            <button onClick={() => updateCourse(c.id, editValues.name)} disabled={loading} style={{ marginRight: 6, padding: '4px 8px' }}>Save</button>
                                            <button onClick={() => { setEditingCourse(null); setEditValues({}); }} style={{ padding: '4px 8px' }}>Cancel</button>
                                        </>
                                    ) : (
                                        <button onClick={() => { setEditingCourse(c.id); setEditValues({ name: c.name }); }} style={{ padding: '4px 8px' }}>Edit</button>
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