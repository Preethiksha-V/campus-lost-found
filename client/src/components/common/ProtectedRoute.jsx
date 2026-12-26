import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Authenticating campus session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="max-w-2xl mx-auto my-16 p-8 bg-white rounded-2xl border border-rose-200 shadow-sm text-center">
        <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
          !
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Institutional Access Restricted</h2>
        <p className="text-sm text-slate-600 mb-6">
          This portal section is restricted to authorized <strong>{allowedRoles.join(' / ')}</strong> personnel.
          Your current authenticated role is <strong>{user.role}</strong>.
        </p>
        <a href="/" className="btn-primary">
          Return to Portal Home
        </a>
      </div>
    );
  }

  return children;
}
