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

    // Format date of birth with month name, e.g., "January 05, 2000"
    const formatDateOfBirth = (dateString) => {
        if (!dateString) return '—';
        try {
            // Normalize to a Date object from either "YYYY-MM-DD" or ISO string
            const iso = dateString.includes('T') ? dateString : `${dateString}T00:00:00Z`;
            const date = new Date(iso);
            if (isNaN(date.getTime())) return dateString;
            return date.toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: '2-digit',
            });
        } catch (e) {
            return dateString;
        }
    };

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <div className="brand">CONNETICUT<br/>UNIVERSITY</div>
                <nav className="nav">
                    <Link to="/welcome"><span className="nav-icon">📊</span> Dashboard</Link>
                    <Link to="/student"><span className="nav-icon">🎓</span> Student</Link>
                    <Link to="/faculty"><span className="nav-icon">👨‍🏫</span> Faculty</Link>
                    <Link to="/archive"><span className="nav-icon">📦</span> Archive</Link>
                    <Link to="/reports" className="active"><span className="nav-icon">📄</span> Reports</Link>
                    <Link to="/system-settings"><span className="nav-icon">⚙️</span> System Settings</Link>
                    <Link to="/profile-settings"><span className="nav-icon">👤</span> Profile Settings</Link>
                </nav>
            </aside>

            <main className="content">
                <div className="topbar">
                    <div className="title">REPORTS</div>
                    <Link to="/profile-settings" className="user-pill">{displayName}</Link>
                </div>

                <div className="tab-nav">
                    <button
                        onClick={() => setActiveTab('students')}
                        className={activeTab === 'students' ? 'tab-button tab-button-active' : 'tab-button'}
                    >
                        Students Report
                    </button>
                    <button
                        onClick={() => setActiveTab('faculties')}
                        className={activeTab === 'faculties' ? 'tab-button tab-button-active' : 'tab-button'}
                    >
                        Faculty Report
                    </button>
                </div>

                {activeTab === 'students' && (
                    <div className="report-panel">
                        <div className="report-controls">
                            <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)} className="form-select">
                                <option value="">All Courses</option>
                                {courses.map(c => (
                                    <option key={c.id} value={c.name}>{c.name}</option>
                                ))}
                            </select>
                            <div className="report-controls-buttons">
                                <button onClick={exportStudentsCsv} className="btn-export btn-export-csv">
                                    Export CSV
                                </button>
                                <button onClick={exportStudentsPdf} className="btn-export btn-export-pdf">
                                    Export PDF
                                </button>
                            </div>
                        </div>

                        <div className="report-grid">
                            {loading ? (
                                <div>Loading…</div>
                            ) : students.map((s, idx) => (
                                <button key={idx} onClick={() => setDetailItem({ type: 'student', item: s })} className="report-card-button">
                                    <div className="report-card">
                                        <div className="report-card-avatar">👤</div>
                                        <div className="report-card-name">{s.name}</div>
                                    </div>
                                </button>
                            ))}
                            {!loading && students.length === 0 && (
                                <div className="report-empty">No students found.</div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'faculties' && (
                    <div className="report-panel">
                        <div className="report-controls">
                            <select value={selectedDepartment} onChange={(e) => setSelectedDepartment(e.target.value)} className="form-select">
                                <option value="">All Departments</option>
                                {departments.map(d => (
                                    <option key={d.id} value={d.name}>{d.name}</option>
                                ))}
                            </select>
                            <div className="report-controls-buttons">
                                <button onClick={exportFacultiesCsv} className="btn-export btn-export-csv">
                                    Export CSV
                                </button>
                                <button onClick={exportFacultiesPdf} className="btn-export btn-export-pdf">
                                    Export PDF
                                </button>
                            </div>
                        </div>
                        <div className="report-grid">
                            {loading ? (
                                <div>Loading…</div>
                            ) : faculties.map((f, idx) => (
                                <button key={idx} onClick={() => setDetailItem({ type: 'faculty', item: f })} className="report-card-button">
                                    <div className="report-card">
                                        <div className="report-card-avatar">👤</div>
                                        <div className="report-card-name">{f.name}</div>
                                    </div>
                                </button>
                            ))}
                            {!loading && faculties.length === 0 && (
                                <div className="report-empty">No faculty found.</div>
                            )}
                        </div>
                    </div>
                )}

                {detailItem && (
                    <div onClick={() => setDetailItem(null)} className="modal-overlay">
                        <div onClick={(e) => e.stopPropagation()} className="modal-content">
                            <div className="modal-header">
                                <div className="modal-title">
                                    {detailItem.type === 'student' ? 'Student' : 'Faculty'} Details
                                </div>
                            </div>
                            <div className="modal-body-container">
                                {detailItem.type === 'student' ? (
                                    <div className="modal-body">
                                        <div>
                                            <strong>Name</strong>
                                            <div>{detailItem.item.name || '—'}</div>
                                        </div>
                                        <div>
                                            <strong>ID</strong>
                                            <div>{detailItem.item.student_id || '—'}</div>
                                        </div>
                                        <div>
                                            <strong>Email</strong>
                                            <div>{detailItem.item.email || '—'}</div>
                                        </div>
                                        <div>
                                            <strong>Phone</strong>
                                            <div>{detailItem.item.phone || '—'}</div>
                                        </div>
                                        <div>
                                            <strong>Gender</strong>
                                            <div>{detailItem.item.gender || '—'}</div>
                                        </div>
                                        <div>
                                            <strong>Date of Birth</strong>
                                            <div>{formatDateOfBirth(detailItem.item.date_of_birth)}</div>
                                        </div>
                                        <div>
                                            <strong>Course</strong>
                                            <div>{detailItem.item.course || '—'}</div>
                                        </div>
                                        <div>
                                            <strong>Department</strong>
                                            <div>{detailItem.item.department || '—'}</div>
                                        </div>
                                        <div>
                                            <strong>Academic Year</strong>
                                            <div>{detailItem.item.academic_year || '—'}</div>
                                        </div>
                                        <div>
                                            <strong>Guardian Name</strong>
                                            <div>{detailItem.item.guardian_name || '—'}</div>
                                        </div>
                                        <div className="modal-body-full-width">
                                            <strong>Address</strong>
                                            <div>{detailItem.item.home_address || '—'}</div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="modal-body">
                                        <div>
                                            <strong>Name</strong>
                                            <div>{detailItem.item.name || '—'}</div>
                                        </div>
                                        <div>
                                            <strong>ID</strong>
                                            <div>{detailItem.item.faculty_id || '—'}</div>
                                        </div>
                                        <div>
                                            <strong>Date of Birth</strong>
                                            {/* Show formatted DOB; handles ISO or plain date */}
                                            <div>{formatDateOfBirth(detailItem.item.date_of_birth)}</div>
                                        </div>
                                        <div>
                                            <strong>Email</strong>
                                            <div>{detailItem.item.email || '—'}</div>
                                        </div>
                                        <div>
                                            <strong>Phone</strong>
                                            <div>{detailItem.item.phone || '—'}</div>
                                        </div>
                                        <div>
                                            <strong>Gender</strong>
                                            <div>{detailItem.item.gender || '—'}</div>
                                        </div>
                                        <div>
                                            <strong>Department</strong>
                                            <div>{detailItem.item.department || '—'}</div>
                                        </div>
                                        <div className="modal-body-full-width">
                                            <strong>Address</strong>
                                            <div>{detailItem.item.home_address || '—'}</div>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button onClick={() => setDetailItem(null)} className="modal-close-btn">Close</button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default Reports;


