import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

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

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <div className="brand">CONNETICUT<br/>UNIVERSITY</div>
                <nav className="nav">
                    <Link to="/welcome" className="active">Dashboard</Link>
                    <Link to="/student">Student</Link>
                    <Link to="/faculty">Faculty</Link>
                    <Link to="/archive">Archive</Link>
                    <Link to="/reports">Reports</Link>
                    <Link to="/system-settings">System Settings</Link>
                    <Link to="/profile-settings">Profile Settings</Link>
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
                        <div style={{ padding: '20px', height: '280px', display: 'flex', alignItems: 'end', gap: '12px' }}>
                            {departments.length > 0 ? departments.map(([dept, count]) => (
                                <div key={dept} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                                    <div 
                                        style={{ 
                                            background: '#007bff', 
                                            height: `${(count / maxStudents) * 200}px`,
                                            width: '100%',
                                            minHeight: count > 0 ? '20px' : '0px',
                                            borderRadius: '4px 4px 0 0',
                                            marginBottom: '8px'
                                        }}
                                    />
                                    <div style={{ fontSize: '12px', fontWeight: 'bold', textAlign: 'center' }}>
                                        {count}
                                    </div>
                                    <div style={{ fontSize: '10px', textAlign: 'center', color: '#666' }}>
                                        {dept.length > 15 ? dept.substring(0, 15) + '...' : dept}
                                    </div>
                                </div>
                            )) : (
                                <div style={{ textAlign: 'center', color: '#666', width: '100%', padding: '40px' }}>
                                    No students found. Add students to see the chart.
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="panel">
                        <div className="panel-title">Total Number of Faculty per Department</div>
                        <div style={{ padding: '20px', height: '280px', display: 'flex', alignItems: 'end', gap: '12px' }}>
                            {facultyDepartments.length > 0 ? facultyDepartments.map(([dept, count]) => (
                                <div key={dept} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                                    <div 
                                        style={{ 
                                            background: '#28a745', 
                                            height: `${(count / maxFaculties) * 200}px`,
                                            width: '100%',
                                            minHeight: count > 0 ? '20px' : '0px',
                                            borderRadius: '4px 4px 0 0',
                                            marginBottom: '8px'
                                        }}
                                    />
                                    <div style={{ fontSize: '12px', fontWeight: 'bold', textAlign: 'center' }}>
                                        {count}
                                    </div>
                                    <div style={{ fontSize: '10px', textAlign: 'center', color: '#666' }}>
                                        {dept.length > 15 ? dept.substring(0, 15) + '...' : dept}
                                    </div>
                                </div>
                            )) : (
                                <div style={{ textAlign: 'center', color: '#666', width: '100%', padding: '40px' }}>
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