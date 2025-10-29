import React from 'react';
import ReactDOM from 'react-dom';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';

import Home from './Home';
import Welcome from './Welcome';
import UserForm from './UserForm';
import Signup from './Signup';
import Login from './Login';
import Student from './Student';
import SystemSettings from './SystemSettings';
import ProfileSettings from './ProfileSettings';
import Faculty from './Faculty';
import Archive from './Archive';
import Reports from './Reports';
import ProtectedRoute from './ProtectedRoute';

function Routers() {
    return (
        <Router>
            <Routes>
                {/* Public routes - anyone can access */}
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                
                {/* Protected routes - need login */}
                <Route path="/welcome" element={
                    <ProtectedRoute>
                        <Welcome />
                    </ProtectedRoute>
                } />
                
                <Route path="/home" element={
                    <ProtectedRoute>
                        <Home />
                    </ProtectedRoute>
                } />
                
                <Route path="/student" element={
                    <ProtectedRoute>
                        <Student />
                    </ProtectedRoute>
                } />
                
                <Route path="/faculty" element={
                    <ProtectedRoute>
                        <Faculty />
                    </ProtectedRoute>
                } />
                
                <Route path="/archive" element={
                    <ProtectedRoute>
                        <Archive />
                    </ProtectedRoute>
                } />
                
                <Route path="/reports" element={
                    <ProtectedRoute>
                        <Reports />
                    </ProtectedRoute>
                } />
                
                <Route path="/system-settings" element={
                    <ProtectedRoute>
                        <SystemSettings />
                    </ProtectedRoute>
                } />

                <Route path="/profile-settings" element={
                    <ProtectedRoute>
                        <ProfileSettings />
                    </ProtectedRoute>
                } />
                
                <Route path="/userform" element={
                    <ProtectedRoute>
                        <UserForm />
                    </ProtectedRoute>
                } />
            </Routes>
        </Router>
    );
}

export default Routers;