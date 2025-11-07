// Imports React library
// React is a JavaScript library for building user interfaces
import React from 'react';
// Imports ReactDOM (not used in this file, but may be needed elsewhere)
// ReactDOM is used to render React components to the DOM (Document Object Model)
import ReactDOM from 'react-dom';
// Imports React Router components for navigation
// BrowserRouter (aliased as Router): Provides routing functionality to the app
// Route: Defines a route (URL path) and which component to render
// Routes: Container for multiple Route components
// Navigate: Programmatically redirects to a different route
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';

// Imports all page components
// These are the components that will be rendered for different routes
import Home from './Home';              // Home page component
import Welcome from './Welcome';        // Welcome/Dashboard page component
import UserForm from './UserForm';     // User form component
import Signup from './Signup';          // Signup/Registration page component
import Login from './Login';            // Login page component (legacy - redirects to selector)
import AdminLogin from './AdminLogin';  // Admin login page component
import StudentLogin from './StudentLogin';  // Student login page component
import FacultyLogin from './FacultyLogin';  // Faculty login page component
import LoginSelector from './LoginSelector';  // Login selection page component
import Student from './Student';        // Student management page component
import SystemSettings from './SystemSettings';  // System settings page component
import ProfileSettings from './ProfileSettings';  // Profile settings page component
import Faculty from './Faculty';       // Faculty management page component
import Reports from './Reports';        // Reports page component
// Imports the ProtectedRoute component
// This component protects routes from unauthorized access
import ProtectedRoute from './ProtectedRoute';

// Routers Component
// This component defines all the routes (URL paths) in the application
// It maps URLs to React components
// Example: /login -> Login component, /student -> Student component
function Routers() {
    return (
        // Router component provides routing functionality to the entire app
        // This must wrap all Route components
        <Router>
            {/* Routes container - holds all route definitions */}
            <Routes>
                {/* Public routes - anyone can access without logging in */}
                
                {/* Root route (/) - redirects to login selector page */}
                {/* replace: Replaces current history entry instead of adding new one */}
                <Route path="/" element={<Navigate to="/login/select" replace />} />
                
                {/* Login selector page - shows options to choose login type */}
                {/* Users can select Admin, Student, or Faculty login */}
                <Route path="/login/select" element={<LoginSelector />} />
                
                {/* Admin login page route - shows admin login form */}
                {/* Only admins should use this page - validates role after login */}
                <Route path="/login/admin" element={<AdminLogin />} />
                
                {/* Student login page route - shows student login form */}
                {/* Only students should use this page - validates role after login */}
                <Route path="/login/student" element={<StudentLogin />} />
                
                {/* Faculty login page route - shows faculty login form */}
                {/* Only faculty should use this page - validates role after login */}
                <Route path="/login/faculty" element={<FacultyLogin />} />
                
                {/* Legacy login route - redirects to login selector for backward compatibility */}
                {/* This ensures old links still work */}
                <Route path="/login" element={<Navigate to="/login/select" replace />} />
                
                {/* Signup page route - shows registration form */}
                {/* Anyone can access this route without authentication */}
                <Route path="/signup" element={<Signup />} />
                
                {/* Protected routes - require user to be logged in */}
                {/* ProtectedRoute component checks authentication before rendering */}
                
                {/* Welcome/Dashboard page route */}
                {/* Only accessible if user is logged in */}
                <Route path="/welcome" element={
                    <ProtectedRoute>
                        <Welcome />
                    </ProtectedRoute>
                } />
                
                {/* Home page route */}
                {/* Only accessible if user is logged in */}
                <Route path="/home" element={
                    <ProtectedRoute>
                        <Home />
                    </ProtectedRoute>
                } />
                
                {/* Student management page route */}
                {/* Only accessible if user is logged in */}
                {/* Admins can add/edit/archive, students/faculty can only view */}
                <Route path="/student" element={
                    <ProtectedRoute>
                        <Student />
                    </ProtectedRoute>
                } />
                
                {/* Faculty management page route */}
                {/* Only accessible if user is logged in */}
                {/* Admins can add/edit/archive, students/faculty can only view */}
                <Route path="/faculty" element={
                    <ProtectedRoute>
                        <Faculty />
                    </ProtectedRoute>
                } />
                
                {/* Reports page route */}
                {/* Only accessible if user is logged in */}
                <Route path="/reports" element={
                    <ProtectedRoute>
                        <Reports />
                    </ProtectedRoute>
                } />
                
                {/* System settings page route */}
                {/* Only accessible if user is logged in */}
                <Route path="/system-settings" element={
                    <ProtectedRoute>
                        <SystemSettings />
                    </ProtectedRoute>
                } />

                {/* Profile settings page route */}
                {/* Only accessible if user is logged in */}
                {/* Admins can edit their profile, students/faculty can only view */}
                <Route path="/profile-settings" element={
                    <ProtectedRoute>
                        <ProfileSettings />
                    </ProtectedRoute>
                } />
                
                {/* User form page route */}
                {/* Only accessible if user is logged in */}
                <Route path="/userform" element={
                    <ProtectedRoute>
                        <UserForm />
                    </ProtectedRoute>
                } />
            </Routes>
        </Router>
    );
}

// Exports the Routers component so it can be imported in other files
// This is the main routing component for the application
export default Routers;