import React, { useState, useEffect } from 'react';

function UserForm() {
    const [users, setUsers] = useState([]);
    const [formData, setFormData] = useState({
        id: null,
        first_name: '',
        last_name: '',
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [isEditing, setIsEditing] = useState(false);

    // Fetch all users on component mount
    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await fetch('http://127.0.0.1:8000/api/signups');
            if (response.ok) {
                const data = await response.json();
                setUsers(data);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        // Clear error when user starts typing
        if (errors[e.target.name]) {
            setErrors({
                ...errors,
                [e.target.name]: ''
            });
        }
    };

    const resetForm = () => {
        setFormData({
            id: null,
            first_name: '',
            last_name: '',
            email: '',
            password: ''
        });
        setErrors({});
        setIsEditing(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        try {
            const url = isEditing 
                ? `http://127.0.0.1:8000/api/signups/${formData.id}`
                : 'http://127.0.0.1:8000/api/signups';
            
            const method = isEditing ? 'PUT' : 'POST';
            
            // Don't send password if it's empty during edit
            const dataToSend = { ...formData };
            if (isEditing && !dataToSend.password) {
                delete dataToSend.password;
            }

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(dataToSend)
            });

            const data = await response.json();

            if (response.ok) {
                alert(isEditing ? 'User updated successfully!' : 'User created successfully!');
                resetForm();
                fetchUsers(); // Refresh the list
            } else {
                if (data.errors) {
                    setErrors(data.errors);
                } else {
                    alert(data.message || 'Something went wrong');
                }
            }
        } catch (error) {
            alert('Network error. Please try again.');
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (user) => {
        setFormData({
            id: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            password: '' // Don't prefill password for security
        });
        setIsEditing(true);
        setErrors({});
    };

    const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this user?')) {
        return;
    }

    try {
        const response = await fetch(`http://127.0.0.1:8000/api/signups/${id}`, {
            method: 'DELETE',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            alert('User deleted successfully!');
            fetchUsers(); // Refresh the list
        } else {
            const errorData = await response.json();
            alert(errorData.message || 'Failed to delete user');
        }
    } catch (error) {
        alert('Network error. Please try again.');
        console.error('Error:', error);
    }
};


    return (
        <div style={{ maxWidth: '1000px', margin: '20px auto', padding: '20px' }}>
            <h2>User Management</h2>

            {/* Form Section */}
            <div style={{ 
                backgroundColor: '#f9f9f9', 
                padding: '20px', 
                marginBottom: '30px',
                borderRadius: '8px',
                border: '1px solid #ddd'
            }}>
                <h3>{isEditing ? 'Edit User' : 'Add New User'}</h3>
                
                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                        <div>
                            <label>First Name:</label>
                            <input
                                type="text"
                                name="first_name"
                                value={formData.first_name}
                                onChange={handleChange}
                                style={{ 
                                    width: '100%', 
                                    padding: '8px', 
                                    marginTop: '5px',
                                    border: errors.first_name ? '1px solid red' : '1px solid #ccc',
                                    borderRadius: '4px'
                                }}
                                required
                            />
                            {errors.first_name && (
                                <span style={{ color: 'red', fontSize: '14px' }}>
                                    {errors.first_name[0]}
                                </span>
                            )}
                        </div>

                        <div>
                            <label>Last Name:</label>
                            <input
                                type="text"
                                name="last_name"
                                value={formData.last_name}
                                onChange={handleChange}
                                style={{ 
                                    width: '100%', 
                                    padding: '8px', 
                                    marginTop: '5px',
                                    border: errors.last_name ? '1px solid red' : '1px solid #ccc',
                                    borderRadius: '4px'
                                }}
                                required
                            />
                            {errors.last_name && (
                                <span style={{ color: 'red', fontSize: '14px' }}>
                                    {errors.last_name[0]}
                                </span>
                            )}
                        </div>
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label>Email:</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            style={{ 
                                width: '100%', 
                                padding: '8px', 
                                marginTop: '5px',
                                border: errors.email ? '1px solid red' : '1px solid #ccc',
                                borderRadius: '4px'
                            }}
                            required
                        />
                        {errors.email && (
                            <span style={{ color: 'red', fontSize: '14px' }}>
                                {errors.email[0]}
                            </span>
                        )}
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label>Password {isEditing && <span style={{ fontSize: '12px', color: '#666' }}>(leave blank to keep current)</span>}:</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            style={{ 
                                width: '100%', 
                                padding: '8px', 
                                marginTop: '5px',
                                border: errors.password ? '1px solid red' : '1px solid #ccc',
                                borderRadius: '4px'
                            }}
                            required={!isEditing}
                        />
                        {errors.password && (
                            <span style={{ color: 'red', fontSize: '14px' }}>
                                {errors.password[0]}
                            </span>
                        )}
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button 
                            type="submit" 
                            disabled={loading}
                            style={{
                                padding: '10px 20px',
                                backgroundColor: loading ? '#ccc' : (isEditing ? '#28a745' : '#007bff'),
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: loading ? 'not-allowed' : 'pointer'
                            }}
                        >
                            {loading ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update User' : 'Create User')}
                        </button>
                        
                        {isEditing && (
                            <button 
                                type="button"
                                onClick={resetForm}
                                style={{
                                    padding: '10px 20px',
                                    backgroundColor: '#6c757d',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Users List Section */}
            <div>
                <h3>Users List</h3>
                {users.length === 0 ? (
                    <p style={{ color: '#666', fontStyle: 'italic' }}>No users found.</p>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ 
                            width: '100%', 
                            borderCollapse: 'collapse',
                            backgroundColor: 'white',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                        }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f8f9fa' }}>
                                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>ID</th>
                                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>First Name</th>
                                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Last Name</th>
                                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Email</th>
                                    <th style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #ddd' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => (
                                    <tr key={user.id} style={{ borderBottom: '1px solid #eee' }}>
                                        <td style={{ padding: '12px' }}>{user.id}</td>
                                        <td style={{ padding: '12px' }}>{user.first_name}</td>
                                        <td style={{ padding: '12px' }}>{user.last_name}</td>
                                        <td style={{ padding: '12px' }}>{user.email}</td>
                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                            <button
                                                onClick={() => handleEdit(user)}
                                                style={{
                                                    padding: '6px 12px',
                                                    marginRight: '8px',
                                                    backgroundColor: '#1707ffff',
                                                    color: 'black',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '14px'
                                                }}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(user.id)}
                                                style={{
                                                    padding: '6px 12px',
                                                    backgroundColor: '#dc3545',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '14px'
                                                }}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default UserForm;