import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function SystemSettings() {
	// Tab navigation state
	const [activeTab, setActiveTab] = useState('departments'); // 'departments' | 'courses' | 'academicYears'

	// Departments state
	const [departments, setDepartments] = useState([]);
	const [newDept, setNewDept] = useState('');
	const [editingDept, setEditingDept] = useState(null);
	const [editValues, setEditValues] = useState({});

	// Courses state
	const [courses, setCourses] = useState([]);
	const [selectedDeptId, setSelectedDeptId] = useState('');
	const [newCourse, setNewCourse] = useState('');
	const [editingCourse, setEditingCourse] = useState(null);

	// Academic Years state
	const [academicYears, setAcademicYears] = useState([]);
	const [newAcadYear, setNewAcadYear] = useState(''); // e.g. "2024-2025"
	const [editingAcadYear, setEditingAcadYear] = useState(null);

	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');

	// ---------------- Departments ----------------
	// Load departments from API so users can manage them
	const loadDepartments = async () => {
		const res = await fetch('/api/departments');
		const data = await res.json();
		setDepartments(data);
	};

	// Add a new department by name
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

	// Update department name by id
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
			if (!res.ok) throw new Error((data && data.message) || 'Update failed');
			await loadDepartments();
			setEditingDept(null);
		} catch (e) {
			setError(e.message);
		} finally {
			setLoading(false);
		}
	};

	// Archive a department (soft-delete)
	const archiveDepartment = async (id) => {
		if (!confirm('Are you sure you want to archive this department?')) return;
		setLoading(true);
		setError('');
		try {
			const res = await fetch(`/api/departments/${id}`, { method: 'DELETE' });
			if (!res.ok) {
				const text = await res.text();
				const data = text ? JSON.parse(text) : null;
				throw new Error((data && data.message) || 'Failed to archive department');
			}
			await loadDepartments();
		} catch (e) {
			setError(e.message);
		} finally {
			setLoading(false);
		}
	};

	// ---------------- Courses ----------------
	// Load courses; optionally filter by department id
	const loadCourses = async (deptId = '') => {
		const qs = deptId ? `?department_id=${deptId}` : '';
		const res = await fetch('/api/courses' + qs);
		const data = await res.json();
		setCourses(data);
	};

	// Add a new course under the selected department
	const addCourse = async () => {
		if (!newCourse.trim() || !selectedDeptId) return;
		setLoading(true);
		setError('');
		try {
			const res = await fetch('/api/courses', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ department_id: Number(selectedDeptId), name: newCourse.trim() })
			});
			const text = await res.text();
			const data = text ? JSON.parse(text) : null;
			if (!res.ok) throw new Error((data && data.message) || 'Failed to add course');
			setNewCourse('');
			await loadCourses(selectedDeptId);
		} catch (e) {
			setError(e.message);
		} finally {
			setLoading(false);
		}
	};

	// Update course name by id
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
			if (!res.ok) throw new Error((data && data.message) || 'Update failed');
			await loadCourses(selectedDeptId);
			setEditingCourse(null);
		} catch (e) {
			setError(e.message);
		} finally {
			setLoading(false);
		}
	};

	// Archive a course (soft-delete)
	const archiveCourse = async (id) => {
		if (!confirm('Are you sure you want to archive this course?')) return;
		setLoading(true);
		setError('');
		try {
			const res = await fetch(`/api/courses/${id}`, { method: 'DELETE' });
			if (!res.ok) {
				const text = await res.text();
				const data = text ? JSON.parse(text) : null;
				throw new Error((data && data.message) || 'Failed to archive course');
			}
			await loadCourses(selectedDeptId);
		} catch (e) {
			setError(e.message);
		} finally {
			setLoading(false);
		}
	};

	// ---------------- Academic Years ----------------
	// Load academic years list
	const loadAcademicYears = async () => {
		const res = await fetch('/api/academic-years');
		const data = await res.json();
		setAcademicYears(data);
	};

	// Add a new academic year (e.g., "2024-2025")
	const addAcademicYear = async () => {
		if (!newAcadYear.trim()) return;
		setLoading(true);
		setError('');
		try {
			const res = await fetch('/api/academic-years', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name: newAcadYear.trim() })
			});
			const text = await res.text();
			const data = text ? JSON.parse(text) : null;
			if (!res.ok) throw new Error((data && data.message) || 'Failed to add academic year');
			setNewAcadYear('');
			await loadAcademicYears();
		} catch (e) {
			setError(e.message);
		} finally {
			setLoading(false);
		}
	};

	// Update academic year name by id
	const updateAcademicYear = async (id, name) => {
		setLoading(true);
		setError('');
		try {
			const res = await fetch(`/api/academic-years/${id}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name })
			});
			const text = await res.text();
			const data = text ? JSON.parse(text) : null;
			if (!res.ok) throw new Error((data && data.message) || 'Update failed');
			await loadAcademicYears();
			setEditingAcadYear(null);
		} catch (e) {
			setError(e.message);
		} finally {
			setLoading(false);
		}
	};

	// Archive an academic year (soft-delete)
	const archiveAcademicYear = async (id) => {
		if (!confirm('Are you sure you want to archive this academic year?')) return;
		setLoading(true);
		setError('');
		try {
			const res = await fetch(`/api/academic-years/${id}`, { method: 'DELETE' });
			if (!res.ok) {
				const text = await res.text();
				const data = text ? JSON.parse(text) : null;
				throw new Error((data && data.message) || 'Failed to archive academic year');
			}
			await loadAcademicYears();
		} catch (e) {
			setError(e.message);
		} finally {
			setLoading(false);
		}
	};

	// Initial loads
	useEffect(() => { loadDepartments(); loadAcademicYears(); }, []);
	useEffect(() => { loadCourses(selectedDeptId); }, [selectedDeptId]);

	const user = (() => { try { return JSON.parse(localStorage.getItem('currentUser')) || null; } catch (_) { return null; } })();
	const displayName = user ? `${user.first_name} ${user.last_name}` : 'Guest';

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
					<Link to="/system-settings" className="active"><span className="nav-icon">⚙️</span> System Settings</Link>
					<Link to="/profile-settings"><span className="nav-icon">👤</span> Profile Settings</Link>
				</nav>
			</aside>

			<main className="content">
				<div className="topbar">
					<div className="title">SYSTEM SETTINGS</div>
					<Link to="/profile-settings" className="user-pill">{displayName}</Link>
				</div>

				{error ? <div className="error-message" style={{ marginBottom: 10 }}>{error}</div> : null}

				{/* Tabs selector */}
				<div className="tabs" style={{ marginBottom: 12 }}>
					<button className={`tab-btn ${activeTab === 'departments' ? 'active' : ''}`} onClick={() => setActiveTab('departments')}>Departments</button>
					<button className={`tab-btn ${activeTab === 'courses' ? 'active' : ''}`} onClick={() => setActiveTab('courses')}>Courses</button>
					<button className={`tab-btn ${activeTab === 'academicYears' ? 'active' : ''}`} onClick={() => setActiveTab('academicYears')}>Academic Years</button>
				</div>

				{/* Departments tab */}
				{activeTab === 'departments' && (
					<section className="panel settings-panel">
						<div className="panel-title settings-panel-title">Departments</div>
						<div className="settings-input-group">
							<input placeholder="Add department" value={newDept} onChange={(e) => setNewDept(e.target.value)} className="settings-input" />
							<button onClick={addDepartment} disabled={loading} className="btn-primary">Add Department</button>
						</div>
						<table className="table">
							<thead>
								<tr className="table-header">
									<th>Department Name</th>
									<th></th>
								</tr>
							</thead>
							<tbody>
								{departments.map(d => (
									<tr key={d.id} className="table-row">
										<td>
											{editingDept === d.id ? (
												<input value={editValues.name || d.name} onChange={(e) => setEditValues({ ...editValues, name: e.target.value })} className="table-edit-input" />
											) : d.name}
										</td>
										<td className="table-cell-center">
											{editingDept === d.id ? (
												<>
													<button onClick={() => updateDepartment(d.id, editValues.name)} disabled={loading} className="table-action-btn">Save</button>
													<button onClick={() => { setEditingDept(null); setEditValues({}); }} className="table-action-btn table-action-btn-cancel">Cancel</button>
												</>
											) : (
												<>
													<button onClick={() => { setEditingDept(d.id); setEditValues({ name: d.name }); }} className="table-action-btn">Edit</button>
													<button onClick={() => archiveDepartment(d.id)} disabled={loading} style={{ background: '#dc2626', color: 'white', marginLeft: '8px' }} className="table-action-btn">Archive</button>
												</>
											)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</section>
				)}

				{/* Courses tab */}
				{activeTab === 'courses' && (
					<section className="panel settings-panel">
						<div className="panel-title settings-panel-title">Courses</div>
						<div className="settings-input-group">
							<select value={selectedDeptId} onChange={(e) => setSelectedDeptId(e.target.value)} className="form-select">
								<option value="">Select department</option>
								{departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
							</select>
							<input placeholder="Add course" value={newCourse} onChange={(e) => setNewCourse(e.target.value)} className="settings-input" />
							<button onClick={addCourse} disabled={loading || !selectedDeptId} className="btn-primary">Add Course</button>
						</div>
						<table className="table">
							<thead>
								<tr className="table-header">
									<th>Course Name</th>
									<th>Department</th>
									<th></th>
								</tr>
							</thead>
							<tbody>
								{courses.map(c => (
									<tr key={c.id} className="table-row">
										<td>{editingCourse === c.id ? (
											<input value={editValues.name || c.name} onChange={(e) => setEditValues({ ...editValues, name: e.target.value })} className="table-edit-input" />
										) : c.name}</td>
										<td>{c.department ? c.department.name : ''}</td>
										<td className="table-cell-center">
											{editingCourse === c.id ? (
												<>
													<button onClick={() => updateCourse(c.id, editValues.name)} disabled={loading} className="table-action-btn">Save</button>
													<button onClick={() => { setEditingCourse(null); setEditValues({}); }} className="table-action-btn table-action-btn-cancel">Cancel</button>
												</>
											) : (
												<>
													<button onClick={() => { setEditingCourse(c.id); setEditValues({ name: c.name }); }} className="table-action-btn">Edit</button>
													<button onClick={() => archiveCourse(c.id)} disabled={loading} style={{ background: '#dc2626', color: 'white', marginLeft: '8px' }} className="table-action-btn">Archive</button>
												</>
											)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</section>
				)}

				{/* Academic Years tab */}
				{activeTab === 'academicYears' && (
					<section className="panel settings-panel">
						<div className="panel-title settings-panel-title">Academic Years</div>
						<div className="settings-input-group">
							<input placeholder="e.g. 2024-2025" value={newAcadYear} onChange={(e) => setNewAcadYear(e.target.value)} className="settings-input" />
							<button onClick={addAcademicYear} disabled={loading} className="btn-primary">Add Academic Year</button>
						</div>
						<table className="table">
							<thead>
								<tr className="table-header">
									<th>Academic Year</th>
									<th></th>
								</tr>
							</thead>
							<tbody>
								{academicYears.map(y => (
									<tr key={y.id} className="table-row">
										<td>{editingAcadYear === y.id ? (
											<input value={editValues.name || y.name} onChange={(e) => setEditValues({ ...editValues, name: e.target.value })} className="table-edit-input" />
										) : y.name}</td>
										<td className="table-cell-center">
											{editingAcadYear === y.id ? (
												<>
													<button onClick={() => updateAcademicYear(y.id, editValues.name)} disabled={loading} className="table-action-btn">Save</button>
													<button onClick={() => { setEditingAcadYear(null); setEditValues({}); }} className="table-action-btn table-action-btn-cancel">Cancel</button>
												</>
											) : (
												<>
													<button onClick={() => { setEditingAcadYear(y.id); setEditValues({ name: y.name }); }} className="table-action-btn">Edit</button>
													<button onClick={() => archiveAcademicYear(y.id)} disabled={loading} style={{ background: '#dc2626', color: 'white', marginLeft: '8px' }} className="table-action-btn">Archive</button>
												</>
											)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</section>
				)}
			</main>
		</div>
	);
}

export default SystemSettings;