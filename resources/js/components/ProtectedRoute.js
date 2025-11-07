// Imports React library and hooks (useState, useEffect)
// React is a JavaScript library for building user interfaces
// useState: Manages component state (data that can change)
// useEffect: Runs code when component mounts or when dependencies change
import React, { useState, useEffect } from 'react';
// Imports React Router components for navigation
// Navigate: Programmatically redirects to a different route
// useLocation: Gets the current route location (URL path)
import { Navigate, useLocation } from 'react-router-dom';

// ProtectedRoute Component
// This component acts as a "guard" that protects routes from unauthorized access
// It checks if a user is logged in before allowing them to access protected pages
// If user is not logged in, they are redirected to the login page
function ProtectedRoute({ children }) {
    // children: The component(s) that should be rendered if user is authenticated
    // Example: <ProtectedRoute><Welcome /></ProtectedRoute> - Welcome is the children
    
    // Gets the current route location (URL path)
    // Example: "/welcome", "/student", "/faculty"
    // This is used to log which route is being protected
    const location = useLocation();
    
    // State to track authentication status
    // null = still checking authentication
    // true = user is authenticated (logged in)
    // false = user is not authenticated (not logged in)
    const [isAuthenticated, setIsAuthenticated] = useState(null);
    // State to track if authentication check is in progress
    // true = checking authentication, false = check complete
    const [isLoading, setIsLoading] = useState(true);

    // useEffect hook runs when component first loads (mounts) or when route changes
    // This effect checks if the user is authenticated before allowing access
    useEffect(() => {
        // Function to check if user is authenticated
        // This runs immediately (synchronously) - doesn't wait for async operations
        const checkAuth = () => {
            // Logs which route is being protected (for debugging)
            console.log('🔒 ProtectedRoute: Checking authentication for:', location.pathname);
            
            try {
                // Gets user data from localStorage (browser's local storage)
                // localStorage stores data as strings, so we get it as a string first
                const currentUserStr = localStorage.getItem('currentUser');
                // Logs whether user data exists (for debugging)
                // !! converts to boolean: true if exists, false if null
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

                // SECURITY CHECK 5: Validate role field
                // Role must be one of: 'admin', 'student', or 'faculty'
                // If role is missing, default to 'student' for security
                if (!currentUser.role) {
                    // If role is missing, set default to 'student' for security
                    currentUser.role = 'student';
                    // Update localStorage with the default role
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                } else if (!['admin', 'student', 'faculty'].includes(currentUser.role)) {
                    // If role is invalid (not admin, student, or faculty), reject for security
                    console.log('🔒 ProtectedRoute: Invalid role - DENYING ACCESS');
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