import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-500">Loading Campus Connect...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // Redirect to default dashboard based on their role
    switch (user?.role) {
      case 'Staff':
        return <Navigate to="/staff-dashboard" replace />;
      case 'Warden':
        return <Navigate to="/warden-dashboard" replace />;
      case 'Admin':
        return <Navigate to="/admin-dashboard" replace />;
      case 'Student':
      default:
        return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
};
