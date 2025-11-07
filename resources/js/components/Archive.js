import React, { useEffect, useState } from 'react'; 
import { Link } from 'react-router-dom';
// Imports authentication utility function
// isAdmin: Checks if current user is admin (only admins can see Reports)
import { isAdmin } from '../utils/auth';
function Archive() {
    const [students, setStudents] = useState([]);
    const [faculties, setFaculties] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('students');

    const user = (() => {
        try { return JSON.parse(localStorage.getItem('currentUser')) || null; } catch (_) { return null; }
    })();

    const displayName = user ? `${user.first_name} ${user.last_name}` : 'Guest';

    const fetchArchivedStudents = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/students?include_archived=1');
            const data = await res.json();
            if (res.ok) {
                setStudents(data.filter(s => s.is_archived === true || s.is_archived === 1));
            }
        } catch (e) {
            setError('Failed to load archived students');
        } finally {
            setLoading(false);
        }
    };

    const fetchArchivedFaculties = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/faculties?include_archived=1');
            const data = await res.json();
            if (res.ok) {
                setFaculties(data.filter(f => f.is_archived === true || f.is_archived === 1));
            }
        } catch (e) {
            setError('Failed to load archived faculties');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchArchivedStudents();
        fetchArchivedFaculties();
    }, []);

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <div className="brand">CONNETICUT<br/>UNIVERSITY</div>
                <nav className="nav">
                    <Link to="/welcome"><span className="nav-icon">📊</span> Dashboard</Link>
                    <Link to="/student"><span className="nav-icon">🎓</span> Student</Link>
                    <Link to="/faculty"><span className="nav-icon">👨‍🏫</span> Faculty</Link>
                    <Link to="/archive" className="active"><span className="nav-icon">📦</span> Archive</Link>
                    {/* Reports link - only visible to admins */}
                    {isAdmin() && <Link to="/reports"><span className="nav-icon">📄</span> Reports</Link>}
                    <Link to="/system-settings"><span className="nav-icon">⚙️</span> System Settings</Link>
                    <Link to="/profile-settings"><span className="nav-icon">👤</span> Profile Settings</Link>
                </nav>
            </aside>

            <main className="content">
                <div className="topbar">
                    <div className="title">ARCHIVE</div>
                    <Link to="/profile-settings" className="user-pill">{displayName}</Link>
                </div>

                <div className="archive-tabs">
                    <button
                        onClick={() => setActiveTab('students')}
                        className={activeTab === 'students' ? 'archive-tab-button archive-tab-button-active' : 'archive-tab-button'}
                    >
                        Archived Students ({students.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('faculties')}
                        className={activeTab === 'faculties' ? 'archive-tab-button archive-tab-button-active' : 'archive-tab-button'}
                    >
                        Archived Faculties ({faculties.length})
                    </button>
                </div>

                {error ? <div className="error-message" style={{ marginBottom: 10 }}>{error}</div> : null}

                {activeTab === 'students' && (
                    <div className="table-wrapper" style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8 }}>
                        <table className="table">
                            <thead>
                                <tr className="table-header">
                                    <th>Student ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Gender</th>
                                    <th>Course</th>
                                    <th>Department</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="table-empty-large">
                                            {loading ? 'Loading...' : 'No archived students'}
                                        </td>
                                    </tr>
                                ) : (
                                    students.map(s => (
                                        <tr key={s.id} className="table-row">
                                            <td>{s.student_id}</td>
                                            <td>{s.name}</td>
                                            <td>{s.email}</td>
                                            <td>{s.phone}</td>
                                            <td>{s.gender}</td>
                                            <td>{s.course}</td>
                                            <td>{s.department}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'faculties' && (
                    <div className="table-wrapper" style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8 }}>
                        <table className="table">
                            <thead>
                                <tr className="table-header">
                                    <th>Faculty ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Gender</th>
                                    <th>Department</th>
                                </tr>
                            </thead>
                            <tbody>
                                {faculties.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="table-empty-large">
                                            {loading ? 'Loading...' : 'No archived faculties'}
                                        </td>
                                    </tr>
                                ) : (
                                    faculties.map(f => (
                                        <tr key={f.id} className="table-row">
                                            <td>{f.faculty_id}</td>
                                            <td>{f.name}</td>
                                            <td>{f.email}</td>
                                            <td>{f.phone}</td>
                                            <td>{f.gender}</td>
                                            <td>{f.department}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
}

export default Archive;

