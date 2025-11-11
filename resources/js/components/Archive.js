import React, { useEffect, useState } from 'react'; 
import { Link } from 'react-router-dom';
function Archive() {
    const [students, setStudents] = useState([]);
    const [faculties, setFaculties] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [academicYears, setAcademicYears] = useState([]);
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

    const fetchArchivedDepartments = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/departments?include_archived=1');
            const data = await res.json();
            if (res.ok) {
                setDepartments(data.filter(d => d.is_archived === true || d.is_archived === 1));
            }
        } catch (e) {
            setError('Failed to load archived departments');
        } finally {
            setLoading(false);
        }
    };

    const fetchArchivedCourses = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/courses?include_archived=1');
            const data = await res.json();
            if (res.ok) {
                setCourses(data.filter(c => c.is_archived === true || c.is_archived === 1));
            }
        } catch (e) {
            setError('Failed to load archived courses');
        } finally {
            setLoading(false);
        }
    };

    const fetchArchivedAcademicYears = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/academic-years?include_archived=1');
            const data = await res.json();
            if (res.ok) {
                setAcademicYears(data.filter(y => y.is_archived === true || y.is_archived === 1));
            }
        } catch (e) {
            setError('Failed to load archived academic years');
        } finally {
            setLoading(false);
        }
    };

    const restoreStudent = async (id) => {
        try {
            const res = await fetch(`/api/students/${id}/restore`, { method: 'POST' });
            if (res.ok) setStudents(prev => prev.filter(s => s.id !== id));
        } catch (_) {}
    };

    const restoreFaculty = async (id) => {
        try {
            const res = await fetch(`/api/faculties/${id}/restore`, { method: 'POST' });
            if (res.ok) setFaculties(prev => prev.filter(f => f.id !== id));
        } catch (_) {}
    };

    const restoreDepartment = async (id) => {
        try {
            const res = await fetch(`/api/departments/${id}/restore`, { method: 'POST' });
            if (res.ok) setDepartments(prev => prev.filter(d => d.id !== id));
        } catch (_) {}
    };

    const restoreCourse = async (id) => {
        try {
            const res = await fetch(`/api/courses/${id}/restore`, { method: 'POST' });
            if (res.ok) setCourses(prev => prev.filter(c => c.id !== id));
        } catch (_) {}
    };

    const restoreAcademicYear = async (id) => {
        try {
            const res = await fetch(`/api/academic-years/${id}/restore`, { method: 'POST' });
            if (res.ok) setAcademicYears(prev => prev.filter(y => y.id !== id));
        } catch (_) {}
    };

    useEffect(() => {
        fetchArchivedStudents();
        fetchArchivedFaculties();
        fetchArchivedDepartments();
        fetchArchivedCourses();
        fetchArchivedAcademicYears();
    }, []);

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <div className="brand">CONNETICUT<br/>UNIVERSITY</div>
                <nav className="nav">
                    <Link to="/welcome"><span className="nav-icon">📊</span> Dashboard</Link>
                    <Link to="/student"><span className="nav-icon">🎓</span> Student</Link>
                    <Link to="/faculty"><span className="nav-icon">👨‍🏫</span> Faculty</Link>
                    <Link to="/archive"><span className="nav-icon">📦</span> Archive</Link>
                    <Link to="/reports"><span className="nav-icon">📄</span> Reports</Link>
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
                    <button
                        onClick={() => setActiveTab('departments')}
                        className={activeTab === 'departments' ? 'archive-tab-button archive-tab-button-active' : 'archive-tab-button'}
                    >
                        Archived Departments ({departments.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('courses')}
                        className={activeTab === 'courses' ? 'archive-tab-button archive-tab-button-active' : 'archive-tab-button'}
                    >
                        Archived Courses ({courses.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('academicYears')}
                        className={activeTab === 'academicYears' ? 'archive-tab-button archive-tab-button-active' : 'archive-tab-button'}
                    >
                        Archived Academic Years ({academicYears.length})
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
                                            <td className="table-cell-center">
                                                <button onClick={() => restoreStudent(s.id)} className="table-action-btn">Restore</button>
                                            </td>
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
                                            <td className="table-cell-center">
                                                <button onClick={() => restoreFaculty(f.id)} className="table-action-btn">Restore</button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'departments' && (
                    <div className="table-wrapper" style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8 }}>
                        <table className="table">
                            <thead>
                                <tr className="table-header">
                                    <th>Department Name</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {departments.length === 0 ? (
                                    <tr>
                                        <td colSpan="1" className="table-empty-large">
                                            {loading ? 'Loading...' : 'No archived departments'}
                                        </td>
                                    </tr>
                                ) : (
                                    departments.map(d => (
                                        <tr key={d.id} className="table-row">
                                            <td>{d.name}</td>
                                            <td className="table-cell-center">
                                                <button onClick={() => restoreDepartment(d.id)} className="table-action-btn">Restore</button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'courses' && (
                    <div className="table-wrapper" style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8 }}>
                        <table className="table">
                            <thead>
                                <tr className="table-header">
                                    <th>Course Name</th>
                                    <th>Department</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {courses.length === 0 ? (
                                    <tr>
                                        <td colSpan="3" className="table-empty-large">
                                            {loading ? 'Loading...' : 'No archived courses'}
                                        </td>
                                    </tr>
                                ) : (
                                    courses.map(c => (
                                        <tr key={c.id} className="table-row">
                                            <td>{c.name}</td>
                                            <td>{c.department ? c.department.name : ''}</td>
                                            <td className="table-cell-center">
                                                <button onClick={() => restoreCourse(c.id)} className="table-action-btn">Restore</button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'academicYears' && (
                    <div className="table-wrapper" style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8 }}>
                        <table className="table">
                            <thead>
                                <tr className="table-header">
                                    <th>Academic Year</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {academicYears.length === 0 ? (
                                    <tr>
                                        <td colSpan="2" className="table-empty-large">
                                            {loading ? 'Loading...' : 'No archived academic years'}
                                        </td>
                                    </tr>
                                ) : (
                                    academicYears.map(y => (
                                        <tr key={y.id} className="table-row">
                                            <td>{y.name}</td>
                                            <td className="table-cell-center">
                                                <button onClick={() => restoreAcademicYear(y.id)} className="table-action-btn">Restore</button>
                                            </td>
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

