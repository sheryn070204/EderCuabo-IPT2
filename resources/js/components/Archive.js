import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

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
                    <Link to="/welcome">Dashboard</Link>
                    <Link to="/student">Student</Link>
                    <Link to="/faculty">Faculty</Link>
                    <Link to="/archive" className="active">Archive</Link>
                    <Link to="/reports">Reports</Link>
                    <Link to="/system-settings">System Settings</Link>
                    <Link to="/profile-settings">Profile Settings</Link>
                </nav>
            </aside>

            <main className="content">
                <div className="topbar">
                    <div className="title">ARCHIVE</div>
                    <Link to="/profile-settings" className="user-pill">{displayName}</Link>
                </div>

                <div style={{ display: 'flex', gap: 8, marginBottom: 20, borderBottom: '2px solid #e5e7eb' }}>
                    <button
                        onClick={() => setActiveTab('students')}
                        style={{
                            padding: '12px 24px',
                            background: activeTab === 'students' ? '#3b82f6' : 'transparent',
                            color: activeTab === 'students' ? 'white' : '#6b7280',
                            border: 'none',
                            borderBottom: activeTab === 'students' ? '3px solid #3b82f6' : '3px solid transparent',
                            cursor: 'pointer',
                            fontWeight: 500,
                            transition: 'all 0.2s'
                        }}
                    >
                        Archived Students ({students.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('faculties')}
                        style={{
                            padding: '12px 24px',
                            background: activeTab === 'faculties' ? '#3b82f6' : 'transparent',
                            color: activeTab === 'faculties' ? 'white' : '#6b7280',
                            border: 'none',
                            borderBottom: activeTab === 'faculties' ? '3px solid #3b82f6' : '3px solid transparent',
                            cursor: 'pointer',
                            fontWeight: 500,
                            transition: 'all 0.2s'
                        }}
                    >
                        Archived Faculties ({faculties.length})
                    </button>
                </div>

                {error ? <div style={{ color: 'red', marginBottom: 10 }}>{error}</div> : null}

                {activeTab === 'students' && (
                    <div style={{ overflowX: 'auto', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8 }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#f3f4f6' }}>
                                    <th style={{ padding: 12, textAlign: 'left' }}>Student ID</th>
                                    <th style={{ padding: 12, textAlign: 'left' }}>Name</th>
                                    <th style={{ padding: 12, textAlign: 'left' }}>Email</th>
                                    <th style={{ padding: 12, textAlign: 'left' }}>Phone</th>
                                    <th style={{ padding: 12, textAlign: 'left' }}>Gender</th>
                                    <th style={{ padding: 12, textAlign: 'left' }}>Course</th>
                                    <th style={{ padding: 12, textAlign: 'left' }}>Department</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>
                                            {loading ? 'Loading...' : 'No archived students'}
                                        </td>
                                    </tr>
                                ) : (
                                    students.map(s => (
                                        <tr key={s.id} style={{ borderTop: '1px solid #e5e7eb' }}>
                                            <td style={{ padding: 12 }}>{s.student_id}</td>
                                            <td style={{ padding: 12 }}>{s.name}</td>
                                            <td style={{ padding: 12 }}>{s.email}</td>
                                            <td style={{ padding: 12 }}>{s.phone}</td>
                                            <td style={{ padding: 12 }}>{s.gender}</td>
                                            <td style={{ padding: 12 }}>{s.course}</td>
                                            <td style={{ padding: 12 }}>{s.department}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'faculties' && (
                    <div style={{ overflowX: 'auto', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8 }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#f3f4f6' }}>
                                    <th style={{ padding: 12, textAlign: 'left' }}>Faculty ID</th>
                                    <th style={{ padding: 12, textAlign: 'left' }}>Name</th>
                                    <th style={{ padding: 12, textAlign: 'left' }}>Email</th>
                                    <th style={{ padding: 12, textAlign: 'left' }}>Phone</th>
                                    <th style={{ padding: 12, textAlign: 'left' }}>Gender</th>
                                    <th style={{ padding: 12, textAlign: 'left' }}>Department</th>
                                </tr>
                            </thead>
                            <tbody>
                                {faculties.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>
                                            {loading ? 'Loading...' : 'No archived faculties'}
                                        </td>
                                    </tr>
                                ) : (
                                    faculties.map(f => (
                                        <tr key={f.id} style={{ borderTop: '1px solid #e5e7eb' }}>
                                            <td style={{ padding: 12 }}>{f.faculty_id}</td>
                                            <td style={{ padding: 12 }}>{f.name}</td>
                                            <td style={{ padding: 12 }}>{f.email}</td>
                                            <td style={{ padding: 12 }}>{f.phone}</td>
                                            <td style={{ padding: 12 }}>{f.gender}</td>
                                            <td style={{ padding: 12 }}>{f.department}</td>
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

