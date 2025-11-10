import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function Student() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [filters, setFilters] = useState({ department: '', course: '', search: '' });
    const [deptList, setDeptList] = useState([]);
    const [courseList, setCourseList] = useState([]);
    
    // Add stats state for dynamic tally boxes
    const [stats, setStats] = useState({ students: 0, faculties: 0, departments: 0 });

    const [newStudent, setNewStudent] = useState({
        name: '',
        student_id: '',
        email: '',
        phone: '',
        gender: '',
        date_of_birth: '',
        home_address: '',
        course: '',
        department: ''
    });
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

    useEffect(() => {
        (async () => {
            try {
                // Determine which department selection we use to load courses
                // Priority: the add-student form's department; fallback to the list filter
                const selectedDeptName = newStudent.department || filters.department;

                const params = new URLSearchParams();
                if (selectedDeptName) {
                    // Map department NAME -> ID because the API expects department_id
                    const dept = deptList.find(d => d.name === selectedDeptName);
                    if (dept) {
                        params.append('department_id', String(dept.id));
                    }
                }
                const c = await fetch('/api/courses?' + params.toString()).then(r => r.json());
                setCourseList(c);
            } catch (_) {}
        })();
        // Re-load courses when either the filter department or form department changes
    }, [filters.department, newStudent.department, deptList]);

    const fetchStudents = async () => {
        setLoading(true);
        setError('');
        try {
            const params = new URLSearchParams();
            if (filters.department) params.append('department', filters.department);
            if (filters.course) params.append('course', filters.course);
            if (filters.search) params.append('search', filters.search);
            const res = await fetch('/api/students?' + params.toString());
            const text = await res.text();
            const data = text ? JSON.parse(text) : [];
            if (!res.ok) {
                console.error('API Error:', res.status, text);
                setError(`Failed to load students: ${res.status}`);
                return;
            }
            setStudents(data);
        } catch (e) {
            console.error('Fetch Error:', e);
            setError('Network error loading students');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchStudents(); }, []);
    useEffect(() => { fetchStudents(); }, [filters.department, filters.course, filters.search]);

    const createStudent = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/students', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newStudent)
            });
            const text = await res.text();
            const data = text ? JSON.parse(text) : null;
            if (!res.ok) {
                const message = (data && data.message) || 'Create failed';
                setError(message);
                return;
            }
            if (data && data.data) {
                setStudents(prev => [data.data, ...prev]);
                // Update stats after adding new student
                fetchStats();
            }
            setNewStudent({ name: '', student_id: '', email: '', phone: '', gender: '', date_of_birth: '', home_address: '', course: '', department: '' });
            setDob({ day: '', month: '', year: '' });
        } catch (e) {
            console.error(e);
            setError('Network error');
        } finally {
            setLoading(false);
        }
    };

    const startEdit = (s) => {
        setEditingId(s.id);
        setEditValues({ ...s });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditValues({});
    };

    const saveEdit = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`/api/students/${editingId}`, {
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
            setStudents(prev => prev.map(p => (p.id === editingId ? updated : p)));
            cancelEdit();
        } catch (e) {
            console.error(e);
            setError('Network error');
        } finally {
            setLoading(false);
        }
    };

    const archiveStudent = async (id) => {
        try {
            await fetch(`/api/students/${id}`, { method: 'DELETE' });
            // Update stats after archiving student
            fetchStats();
        } catch (_) {}
        setStudents(prev => prev.filter(p => p.id !== id));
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
                    <Link to="/student" className="active"><span className="nav-icon">🎓</span> Student</Link>
                    <Link to="/faculty"><span className="nav-icon">👨‍🏫</span> Faculty</Link>
                    <Link to="/reports"><span className="nav-icon">📄</span> Reports</Link>
                    <Link to="/archive"><span className="nav-icon">📦</span> Archive</Link>
                    <Link to="/system-settings"><span className="nav-icon">⚙️</span> System Settings</Link>
                    <Link to="/profile-settings"><span className="nav-icon">👤</span> Profile Settings</Link>
                </nav>
            </aside>

            <main className="content">
                <div className="topbar">
                    <div className="title">STUDENTS TAB</div>
                    <Link to="/profile-settings" className="user-pill">{displayName}</Link>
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

            <div className="filter-bar">
                <input
                    placeholder="Search name or ID"
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    className="filter-search"
                />
                <select value={filters.department} onChange={(e) => setFilters({ ...filters, department: e.target.value, course: '' })} className="form-select">
                    <option value="">Department</option>
                    {deptList.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                </select>
                <select value={filters.course} onChange={(e) => setFilters({ ...filters, course: e.target.value })} className="form-select">
                    <option value="">Course</option>
                    {courseList.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
            </div>

            {error ? <div className="error-message" style={{ marginBottom: 10 }}>{error}</div> : null}

            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr className="table-header">
                            <th>Student ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Gender</th>
                            <th>Home Address</th>
                            <th>Course</th>
                            <th>Department</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map(s => (
                            <tr key={s.id} className="table-row">
                                <td>{editingId === s.id ? (
                                    <input value={editValues.student_id || ''} onChange={(e) => setEditValues({ ...editValues, student_id: e.target.value })} className="table-edit-input" />
                                ) : s.student_id}</td>
                                <td>{editingId === s.id ? (
                                    <input value={editValues.name || ''} onChange={(e) => setEditValues({ ...editValues, name: e.target.value })} className="table-edit-input" />
                                ) : s.name}</td>
                                <td>{editingId === s.id ? (
                                    <input value={editValues.email || ''} onChange={(e) => setEditValues({ ...editValues, email: e.target.value })} className="table-edit-input" />
                                ) : s.email}</td>
                                <td>{editingId === s.id ? (
                                    <input value={editValues.phone || ''} onChange={(e) => setEditValues({ ...editValues, phone: e.target.value })} className="table-edit-input" />
                                ) : s.phone}</td>
                                <td>{editingId === s.id ? (
                                    <select value={editValues.gender || ''} onChange={(e) => setEditValues({ ...editValues, gender: e.target.value })} className="table-edit-input">
                                        <option value="">Select</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                ) : s.gender}</td>
                                <td>{editingId === s.id ? (
                                    <input value={editValues.home_address || ''} onChange={(e) => setEditValues({ ...editValues, home_address: e.target.value })} className="table-edit-input" />
                                ) : s.home_address}</td>
                                <td>{editingId === s.id ? (
                                    <input value={editValues.course || ''} onChange={(e) => setEditValues({ ...editValues, course: e.target.value })} className="table-edit-input" />
                                ) : s.course}</td>
                                <td>{editingId === s.id ? (
                                    <input value={editValues.department || ''} onChange={(e) => setEditValues({ ...editValues, department: e.target.value })} className="table-edit-input" />
                                ) : s.department}</td>
                                <td className="table-cell-nowrap">
                                    {editingId === s.id ? (
                                        <>
                                            <button onClick={saveEdit} disabled={loading} className="table-action-btn">Save</button>
                                            <button onClick={cancelEdit} className="table-action-btn table-action-btn-cancel">Cancel</button>
                                        </>
                                    ) : (
                                        <>
                                            <button onClick={() => startEdit(s)} className="table-action-btn">Edit</button>
                                            <button onClick={() => archiveStudent(s.id)} className="btn-archive">Archive</button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {students.length === 0 && (
                            <tr><td colSpan="9" className="table-empty">{loading ? 'Loading…' : 'No students'}</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="form-container">
                <h3 className="form-title">Add New Student</h3>
                <div className="form-grid">
                    <div className="form-field">
                        <label className="form-label">Student Name</label>
                        <input value={newStudent.name} onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })} className="form-input" required />
                    </div>
                    <div className="form-field">
                        <label className="form-label">Student ID</label>
                        <input value={newStudent.student_id} onChange={(e) => setNewStudent({ ...newStudent, student_id: e.target.value })} className="form-input" required />
                    </div>
                    <div className="form-field">
                        <label className="form-label">Email</label>
                        <input type="email" value={newStudent.email} onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })} className="form-input" required />
                    </div>
                    <div className="form-field">
                        <label className="form-label">Phone Number</label>
                        <input type="tel" value={newStudent.phone} onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })} className="form-input" required />
                    </div>
                    <div className="form-field">
                        <label className="form-label">Gender</label>
                        <select value={newStudent.gender} onChange={(e) => setNewStudent({ ...newStudent, gender: e.target.value })} className="form-select" required>
                            <option value="">Select gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                        </select>
                    </div>
                    <div className="form-field">
                        <label className="form-label">Date of Birth</label>
                        <div className="dob-group">
                            <select value={dob.month} onChange={(e) => { const v = e.target.value; setDob({ ...dob, month: v }); const date = (dob.year && v && dob.day) ? `${dob.year}-${String(v).padStart(2,'0')}-${String(dob.day).padStart(2,'0')}` : ''; setNewStudent({ ...newStudent, date_of_birth: date }); }} className="dob-select">
                                <option value="">Month</option>
                                {Array.from({ length: 12 }, (_, i) => i + 1).map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                            <select value={dob.day} onChange={(e) => { const v = e.target.value; setDob({ ...dob, day: v }); const date = (dob.year && dob.month && v) ? `${dob.year}-${String(dob.month).padStart(2,'0')}-${String(v).padStart(2,'0')}` : ''; setNewStudent({ ...newStudent, date_of_birth: date }); }} className="dob-select">
                                <option value="">Day</option>
                                {Array.from({ length: 31 }, (_, i) => i + 1).map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                            <select value={dob.year} onChange={(e) => { const v = e.target.value; setDob({ ...dob, year: v }); const date = (v && dob.month && dob.day) ? `${v}-${String(dob.month).padStart(2,'0')}-${String(dob.day).padStart(2,'0')}` : ''; setNewStudent({ ...newStudent, date_of_birth: date }); }} className="dob-select">
                                <option value="">Year</option>
                                {Array.from({ length: 70 }, (_, i) => new Date().getFullYear() - i - 10).map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="form-field">
                        <label className="form-label">Home Address</label>
                        <input value={newStudent.home_address} onChange={(e) => setNewStudent({ ...newStudent, home_address: e.target.value })} className="form-input" required />
                    </div>
                    <div className="form-field">
                        <label className="form-label">Department</label>
                        <select value={newStudent.department} onChange={(e) => setNewStudent({ ...newStudent, department: e.target.value, course: '' })} className="form-select" required>
                            <option value="">Select department</option>
                            {deptList.map(d => <option key={d.id} value={String(d.name)}>{d.name}</option>)}
                        </select>
                    </div>
                    <div className="form-field">
                        <label className="form-label">Course</label>
                        <select value={newStudent.course} onChange={(e) => setNewStudent({ ...newStudent, course: e.target.value })} className="form-select" required>
                            <option value="">Select course</option>
                            {courseList.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                        </select>
                    </div>
                </div>
                <div className="form-button-container">
                    <button onClick={createStudent} disabled={loading} className="btn-primary">
                        {loading ? 'Creating...' : 'Create Student'}
                    </button>
                </div>
            </div>
            </main>
        </div>
    );
}

export default Student;