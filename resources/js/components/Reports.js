import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function Reports() {
    const [activeTab, setActiveTab] = useState('students');
    const [departments, setDepartments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [selectedDepartment, setSelectedDepartment] = useState('');
    const [selectedCourse, setSelectedCourse] = useState('');
    const [students, setStudents] = useState([]);
    const [faculties, setFaculties] = useState([]);
    const [loading, setLoading] = useState(false);
    const [detailItem, setDetailItem] = useState(null);

    useEffect(() => {
        (async () => {
            try {
                const d = await fetch('/api/departments').then(r => r.json());
                setDepartments(d);
            } catch (_) {}
            try {
                const c = await fetch('/api/courses').then(r => r.json());
                setCourses(c);
            } catch (_) {}
        })();
    }, []);

    // Fetch data when filters or tab change
    useEffect(() => {
        (async () => {
            setLoading(true);
            try {
                if (activeTab === 'students') {
                    const params = new URLSearchParams();
                    if (selectedCourse) params.append('course', selectedCourse);
                    const res = await fetch('/api/reports/students?' + params.toString());
                    const data = await res.json();
                    setStudents(Array.isArray(data) ? data : []);
                } else {
                    const params = new URLSearchParams();
                    if (selectedDepartment) params.append('department', selectedDepartment);
                    const res = await fetch('/api/reports/faculties?' + params.toString());
                    const data = await res.json();
                    setFaculties(Array.isArray(data) ? data : []);
                }
            } catch (_) {
            } finally {
                setLoading(false);
            }
        })();
    }, [activeTab, selectedCourse, selectedDepartment]);

    const user = (() => {
        try { return JSON.parse(localStorage.getItem('currentUser')) || null; } catch (_) { return null; }
    })();
    const displayName = user ? `${user.first_name} ${user.last_name}` : 'Guest';

    const exportStudentsCsv = () => {
        const params = new URLSearchParams();
        if (selectedCourse) params.append('course', selectedCourse);
        params.append('format', 'csv');
        window.open('/api/reports/students?' + params.toString(), '_blank');
    };

    const exportFacultiesCsv = () => {
        const params = new URLSearchParams();
        if (selectedDepartment) params.append('department', selectedDepartment);
        params.append('format', 'csv');
        window.open('/api/reports/faculties?' + params.toString(), '_blank');
    };

    const exportStudentsPdf = () => {
        const params = new URLSearchParams();
        if (selectedCourse) params.append('course', selectedCourse);
        params.append('format', 'pdf');
        window.open('/api/reports/students?' + params.toString(), '_blank');
    };

    const exportFacultiesPdf = () => {
        const params = new URLSearchParams();
        if (selectedDepartment) params.append('department', selectedDepartment);
        params.append('format', 'pdf');
        window.open('/api/reports/faculties?' + params.toString(), '_blank');
    };

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <div className="brand">CONNETICUT<br/>UNIVERSITY</div>
                <nav className="nav">
                    <Link to="/welcome">Dashboard</Link>
                    <Link to="/student">Student</Link>
                    <Link to="/faculty">Faculty</Link>
                    <Link to="/archive">Archive</Link>
                    <Link to="/reports" className="active">Reports</Link>
                    <Link to="/system-settings">System Settings</Link>
                    <Link to="/profile-settings">Profile Settings</Link>
                </nav>
            </aside>

            <main className="content">
                <div className="topbar">
                    <div className="title">REPORTS</div>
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
                        Students Report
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
                        Faculty Report
                    </button>
                </div>

                {activeTab === 'students' && (
                    <div style={{ background: '#fff', padding: 16, border: '1px solid #e5e7eb', borderRadius: 8 }}>
                        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                            <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)}>
                                <option value="">All Courses</option>
                                {courses.map(c => (
                                    <option key={c.id} value={c.name}>{c.name}</option>
                                ))}
                            </select>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <button onClick={exportStudentsCsv} style={{ padding: '8px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
                                    Export CSV
                                </button>
                                <button onClick={exportStudentsPdf} style={{ padding: '8px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
                                    Export PDF
                                </button>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, marginTop: 16 }}>
                            {loading ? (
                                <div>Loading…</div>
                            ) : students.map((s, idx) => (
                                <button key={idx} onClick={() => setDetailItem({ type: 'student', item: s })} style={{ cursor: 'pointer', padding: 0, border: 'none', background: 'transparent' }}>
                                    <div style={{ background: '#e5e7eb', padding: 16, borderRadius: 8 }}>
                                        <div style={{ width: 96, height: 96, borderRadius: '50%', background: '#1f2937', margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 42 }}>👤</div>
                                        <div style={{ textAlign: 'center', fontWeight: 700 }}>{s.name}</div>
                                    </div>
                                </button>
                            ))}
                            {!loading && students.length === 0 && (
                                <div style={{ color: '#6b7280' }}>No students found.</div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'faculties' && (
                    <div style={{ background: '#fff', padding: 16, border: '1px solid #e5e7eb', borderRadius: 8 }}>
                        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                            <select value={selectedDepartment} onChange={(e) => setSelectedDepartment(e.target.value)}>
                                <option value="">All Departments</option>
                                {departments.map(d => (
                                    <option key={d.id} value={d.name}>{d.name}</option>
                                ))}
                            </select>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <button onClick={exportFacultiesCsv} style={{ padding: '8px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
                                    Export CSV
                                </button>
                                <button onClick={exportFacultiesPdf} style={{ padding: '8px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
                                    Export PDF
                                </button>
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, marginTop: 16 }}>
                            {loading ? (
                                <div>Loading…</div>
                            ) : faculties.map((f, idx) => (
                                <button key={idx} onClick={() => setDetailItem({ type: 'faculty', item: f })} style={{ cursor: 'pointer', padding: 0, border: 'none', background: 'transparent' }}>
                                    <div style={{ background: '#e5e7eb', padding: 16, borderRadius: 8 }}>
                                        <div style={{ width: 96, height: 96, borderRadius: '50%', background: '#1f2937', margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 42 }}>👤</div>
                                        <div style={{ textAlign: 'center', fontWeight: 700 }}>{f.name}</div>
                                    </div>
                                </button>
                            ))}
                            {!loading && faculties.length === 0 && (
                                <div style={{ color: '#6b7280' }}>No faculty found.</div>
                            )}
                        </div>
                    </div>
                )}

                {detailItem && (
                    <div onClick={() => setDetailItem(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                        <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', width: 'min(520px, 96%)', borderRadius: 8, padding: 20 }}>
                            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>
                                {detailItem.type === 'student' ? 'Student' : 'Faculty'} Details
                            </div>
                            {detailItem.type === 'student' ? (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                    <div><strong>Name:</strong> {detailItem.item.name}</div>
                                    <div><strong>ID:</strong> {detailItem.item.student_id}</div>
                                    <div><strong>Email:</strong> {detailItem.item.email}</div>
                                    <div><strong>Phone:</strong> {detailItem.item.phone}</div>
                                    <div><strong>Gender:</strong> {detailItem.item.gender}</div>
                                    <div><strong>Date of Birth:</strong> {detailItem.item.date_of_birth || '—'}</div>
                                    <div><strong>Course:</strong> {detailItem.item.course}</div>
                                    <div><strong>Department:</strong> {detailItem.item.department}</div>
                                    <div style={{ gridColumn: '1 / -1' }}><strong>Address:</strong> {detailItem.item.home_address}</div>
                                </div>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                    <div><strong>Name:</strong> {detailItem.item.name}</div>
                                    <div><strong>ID:</strong> {detailItem.item.faculty_id}</div>
                                    <div><strong>Email:</strong> {detailItem.item.email}</div>
                                    <div><strong>Phone:</strong> {detailItem.item.phone}</div>
                                    <div><strong>Gender:</strong> {detailItem.item.gender}</div>
                                    <div><strong>Department:</strong> {detailItem.item.department}</div>
                                    <div style={{ gridColumn: '1 / -1' }}><strong>Address:</strong> {detailItem.item.home_address}</div>
                                </div>
                            )}
                            <div style={{ textAlign: 'right', marginTop: 16 }}>
                                <button onClick={() => setDetailItem(null)} style={{ padding: '8px 14px' }}>Close</button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default Reports;


