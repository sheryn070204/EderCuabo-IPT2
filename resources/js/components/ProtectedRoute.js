import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children }) {
    const [isAuthenticated, setIsAuthenticated] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkAuth = () => {
            console.log('🔒🔒🔒 NEW ProtectedRoute loaded - checking auth!');
            try {
                const currentUserStr = localStorage.getItem('currentUser');
                console.log('🔒 Current localStorage:', currentUserStr);
                
                // If no user is logged in, set as not authenticated
                if (!currentUserStr) {
                    console.log('🔒 No user - redirecting to login');
                    setIsAuthenticated(false);
                    setIsLoading(false);
                    return;
                }

                // Try to parse the user data
                let currentUser;
                try {
                    currentUser = JSON.parse(currentUserStr);
                    console.log('🔒 Parsed user:', currentUser);
                } catch (e) {
                    console.log('🔒 Invalid JSON - clearing');
                    // Invalid JSON, clear and redirect
                    localStorage.removeItem('currentUser');
                    setIsAuthenticated(false);
                    setIsLoading(false);
                    return;
                }

                // Validate that the user object has required fields
                if (!currentUser || !currentUser.id || !currentUser.email) {
                    console.log('🔒 Invalid user data - clearing');
                    // Invalid user data, clear and redirect
                    localStorage.removeItem('currentUser');
                    setIsAuthenticated(false);
                    setIsLoading(false);
                    return;
                }

                // User data looks valid
                console.log('🔒 User authenticated');
                setIsAuthenticated(true);
                setIsLoading(false);
            } catch (error) {
                console.error('🔒 Auth check failed:', error);
                localStorage.removeItem('currentUser');
                setIsAuthenticated(false);
                setIsLoading(false);
            }
        };

        checkAuth();
    }, []);

    // Show loading state while checking
    if (isLoading) {
        return <div>Loading...</div>;
    }

    // If not authenticated, redirect to login
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    
    // If authenticated, show the protected content
    return children;
}

export default ProtectedRoute;