import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
// Imports authentication utility function
// isAdmin: Checks if current user is admin (only admins can see Reports)
import { isAdmin } from '../utils/auth';

function Welcome() {
    const [stats, setStats] = useState({ 
        students: 0, 
        departments: 0, 
        faculties: 0, 
        students_by_department: {},
        faculties_by_department: {}
    });
    const [loading, setLoading] = useState(true);

    const user = (() => {
        try { return JSON.parse(localStorage.getItem('currentUser')) || null; } catch (_) { return null; }
    })();

    const displayName = user ? `${user.first_name} ${user.last_name}` : 'Guest';

    const fetchStats = async () => {
        try {
            const response = await fetch('/api/dashboard-stats');
            const data = await response.json();
            if (response.ok) {
                setStats(data);
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const maxStudents = Math.max(...Object.values(stats.students_by_department), 1);
    const departments = Object.entries(stats.students_by_department);
    const maxFaculties = Math.max(...Object.values(stats.faculties_by_department), 1);
    const facultyDepartments = Object.entries(stats.faculties_by_department);

    // Color palette for different departments
    const departmentColors = [
        '#007bff', // Blue
        '#28a745', // Green
        '#ffc107', // Amber
        '#dc3545', // Red
        '#17a2b8', // Cyan
        '#6f42c1', // Purple
        '#fd7e14', // Orange
        '#20c997', // Teal
        '#e83e8c', // Pink
        '#6c757d', // Gray
        '#0056b3', // Dark Blue
        '#155724', // Dark Green
        '#856404', // Dark Amber
        '#721c24', // Dark Red
        '#0c5460', // Dark Cyan
        '#4a148c', // Dark Purple
        '#b84300', // Dark Orange
        '#0d6efd', // Primary Blue
        '#198754', // Success Green
        '#ff006e', // Hot Pink
    ];

    // Function to get color for a department based on department name
    // This ensures the same department gets the same color in both charts
    const getDepartmentColor = (deptName) => {
        // Create a simple hash from the department name to get a consistent index
        let hash = 0;
        for (let i = 0; i < deptName.length; i++) {
            hash = deptName.charCodeAt(i) + ((hash << 5) - hash);
        }
        const index = Math.abs(hash) % departmentColors.length;
        return departmentColors[index];
    };

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <div className="brand">CONNETICUT<br/>UNIVERSITY</div>
                <nav className="nav">
                    <Link to="/welcome" className="active"><span className="nav-icon">📊</span> Dashboard</Link>
                    <Link to="/student"><span className="nav-icon">🎓</span> Student</Link>
                    <Link to="/faculty"><span className="nav-icon">👨‍🏫</span> Faculty</Link>
                    {/* Reports link - only visible to admins */}
                    {isAdmin() && <Link to="/reports"><span className="nav-icon">📄</span> Reports</Link>}
                    <Link to="/system-settings"><span className="nav-icon">⚙️</span> System Settings</Link>
                    <Link to="/profile-settings"><span className="nav-icon">👤</span> Profile Settings</Link>
                </nav>
            </aside>

            <main className="content">
                <div className="topbar">
                    <div className="title">DASHBOARD</div>
                    <Link to="/profile-settings" className="user-pill">{displayName}</Link>
                </div>

                <section className="stats">
                    <div className="card">
                        <div>
                            <div className="label">Total number of Students</div>
                            <div className="value">{loading ? '...' : stats.students.toLocaleString()}</div>
                        </div>
                    </div>
                    <div className="card">
                        <div>
                            <div className="label">Total number of Faculties</div>
                            <div className="value">{loading ? '...' : stats.faculties.toLocaleString()}</div>
                        </div>
                    </div>
                    <div className="card">
                        <div>
                            <div className="label">Total number of Department</div>
                            <div className="value">{loading ? '...' : stats.departments.toLocaleString()}</div>
                        </div>
                    </div>
                </section>

                <section className="panels">
                    <div className="panel">
                        <div className="panel-title">Total Number of Students per Department</div>
                        <div className="chart-container">
                            {departments.length > 0 ? departments.map(([dept, count], index) => (
                                <div key={dept} className="chart-bar-item">
                                    <div 
                                        className="chart-bar"
                                        style={{ 
                                            background: getDepartmentColor(dept), 
                                            height: `${(count / maxStudents) * 200}px`,
                                            minHeight: count > 0 ? '20px' : '0px'
                                        }}
                                    />
                                    <div className="chart-count">
                                        {count}
                                    </div>
                                    <div className="chart-label">
                                        {dept.length > 15 ? dept.substring(0, 15) + '...' : dept}
                                    </div>
                                </div>
                            )) : (
                                <div className="chart-empty">
                                    No students found. Add students to see the chart.
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="panel">
                        <div className="panel-title">Total Number of Faculty per Department</div>
                        <div className="chart-container">
                            {facultyDepartments.length > 0 ? facultyDepartments.map(([dept, count], index) => (
                                <div key={dept} className="chart-bar-item">
                                    <div 
                                        className="chart-bar"
                                        style={{ 
                                            background: getDepartmentColor(dept), 
                                            height: `${(count / maxFaculties) * 200}px`,
                                            minHeight: count > 0 ? '20px' : '0px'
                                        }}
                                    />
                                    <div className="chart-count">
                                        {count}
                                    </div>
                                    <div className="chart-label">
                                        {dept.length > 15 ? dept.substring(0, 15) + '...' : dept}
                                    </div>
                                </div>
                            )) : (
                                <div className="chart-empty">
                                    No faculty found. Add faculty members to see the chart.
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Welcome;