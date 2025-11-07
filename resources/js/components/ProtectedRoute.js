import React, { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

function ProtectedRoute({ children }) {
    // Get current location to log which route is being protected
    const location = useLocation();
    
    // State to track authentication status
    // null = checking, true = authenticated, false = not authenticated
    const [isAuthenticated, setIsAuthenticated] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Immediate check - don't wait for any async operations
        const checkAuth = () => {
            console.log('🔒 ProtectedRoute: Checking authentication for:', location.pathname);
            
            try {
                // Get user data from localStorage
                const currentUserStr = localStorage.getItem('currentUser');
                console.log('🔒 ProtectedRoute: localStorage currentUser exists:', !!currentUserStr);
                
                // SECURITY CHECK 1: If no user data exists, user is not authenticated
                if (!currentUserStr || currentUserStr.trim() === '') {
                    console.log('🔒 ProtectedRoute: No user data - DENYING ACCESS');
                    // Clear any invalid data
                    localStorage.removeItem('currentUser');
                    setIsAuthenticated(false);
                    setIsLoading(false);
                    return;
                }

                // SECURITY CHECK 2: Try to parse the JSON data
                let currentUser;
                try {
                    currentUser = JSON.parse(currentUserStr);
                    console.log('🔒 ProtectedRoute: Parsed user data:', currentUser);
                } catch (e) {
                    console.log('🔒 ProtectedRoute: Invalid JSON - DENYING ACCESS');
                    // Invalid JSON format - clear and deny access
                    localStorage.removeItem('currentUser');
                    setIsAuthenticated(false);
                    setIsLoading(false);
                    return;
                }

                // SECURITY CHECK 3: Validate that user object exists and has required fields
                // Must have: id, email, and at least one of: first_name or admin_id
                if (!currentUser || 
                    typeof currentUser !== 'object' ||
                    !currentUser.id || 
                    !currentUser.email ||
                    (!currentUser.first_name && !currentUser.admin_id)) {
                    console.log('🔒 ProtectedRoute: Invalid user structure - DENYING ACCESS');
                    // Invalid user data structure - clear and deny access
                    localStorage.removeItem('currentUser');
                    setIsAuthenticated(false);
                    setIsLoading(false);
                    return;
                }

                // SECURITY CHECK 4: Validate data types
                // ID must be a number or numeric string
                // Email must be a string and contain @ symbol
                const idValid = currentUser.id && (typeof currentUser.id === 'number' || !isNaN(parseInt(currentUser.id)));
                const emailValid = typeof currentUser.email === 'string' && currentUser.email.includes('@');
                
                if (!idValid || !emailValid) {
                    console.log('🔒 ProtectedRoute: Invalid data types - DENYING ACCESS');
                    // Invalid data types - clear and deny access
                    localStorage.removeItem('currentUser');
                    setIsAuthenticated(false);
                    setIsLoading(false);
                    return;
                }

                // All security checks passed - user is authenticated
                console.log('🔒 ProtectedRoute: Authentication SUCCESS - allowing access');
                setIsAuthenticated(true);
                setIsLoading(false);
            } catch (error) {
                // Any unexpected error - deny access for security
                console.error('🔒 ProtectedRoute: Auth check failed with error:', error);
                localStorage.removeItem('currentUser');
                setIsAuthenticated(false);
                setIsLoading(false);
            }
        };

        // Run authentication check immediately (synchronously)
        checkAuth();
    }, [location.pathname]); // Re-check when route changes

    // CRITICAL: If not authenticated, immediately redirect - don't wait for loading
    // This prevents any flash of protected content
    if (isAuthenticated === false) {
        console.log('🔒 ProtectedRoute: Redirecting to /login');
        return <Navigate to="/login" replace />;
    }

    // Show loading state while checking authentication
    // This prevents flash of protected content before redirect
    if (isLoading || isAuthenticated === null) {
        return (
            <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                height: '100vh',
                fontSize: '18px',
                backgroundColor: '#f5f5f5'
            }}>
                Checking authentication...
            </div>
        );
    }

    // User is authenticated - render the protected content
    return children;
}

export default ProtectedRoute;