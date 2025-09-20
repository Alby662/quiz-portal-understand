import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role-based access if required
  if (requiredRole && user.role !== requiredRole) {
    // Allow admin to access teacher routes and vice versa
    if ((requiredRole === 'teacher' && user.role === 'admin') || 
        (requiredRole === 'admin' && user.role === 'teacher')) {
      // Allow access - both are authorized users
    } else {
      // Redirect based on user role
      const redirectPath = (user.role === 'teacher' || user.role === 'admin') 
        ? '/teacher/Dashboard' 
        : '/candidate/Dashboard';
      return <Navigate to={redirectPath} replace />;
    }
  }

  return children;
};

export default ProtectedRoute;