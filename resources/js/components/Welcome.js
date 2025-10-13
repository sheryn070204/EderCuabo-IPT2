import React from 'react';
import { Link } from 'react-router-dom';

function Welcome() {
    const user = (() => {
        try { return JSON.parse(localStorage.getItem('currentUser')) || null; } catch (_) { return null; }
    })();

    const displayName = user ? `${user.first_name} ${user.last_name}` : 'Guest';

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <div className="brand">URIOS<br/>UNIVERSITY</div>
                <nav className="nav">
                    <Link to="/welcome" className="active">Dashboard</Link>
                    <Link to="/student">Student</Link>
                    <a href="#">Faculty</a>
                    <a href="#">Archive</a>
                    <a href="#">System Settings</a>
                    <a href="#">Profile Settings</a>
                </nav>
            </aside>

            <main className="content">
                <div className="topbar">
                    <div className="title">DASHBOARD</div>
                    <div className="user-pill">{displayName}</div>
                </div>

                <section className="stats">
                    <div className="card">
                        <div>
                            <div className="label">Total number of Students</div>
                            <div className="value">2,050</div>
                        </div>
                    </div>
                    <div className="card">
                        <div>
                            <div className="label">Total number of Faculties</div>
                            <div className="value">93</div>
                        </div>
                    </div>
                    <div className="card">
                        <div>
                            <div className="label">Total number of Department</div>
                            <div className="value">6</div>
                        </div>
                    </div>
                </section>

                <section className="panels">
                    <div className="panel">
                        <div className="panel-title">Total Number of Students per Department</div>
                        <div className="chart-placeholder" />
                    </div>
                    <div className="panel">
                        <div className="panel-title">Total Number of Faculty per Department</div>
                        <div className="chart-placeholder" />
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Welcome;