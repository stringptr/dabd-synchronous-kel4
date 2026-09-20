import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../common/LoadingSpinner';

export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner message="Checking administrator privileges..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: 'var(--space-12) var(--space-4)' }}>
        <div style={{ display: 'inline-flex', padding: 'var(--space-4)', borderRadius: '50%', background: '#fee2e2', color: '#b91c1c', marginBottom: 'var(--space-4)' }}>
          <ShieldAlert size={48} />
        </div>
        <h2>Access Denied (403)</h2>
        <p style={{ maxWidth: '480px', margin: '0 auto var(--space-6) auto' }}>
          This page requires administrative privileges. Your current account does not have permission to access the product administration portal.
        </p>
        <Link to="/products" className="btn btn-primary">
          Return to Store Catalog
        </Link>
      </div>
    );
  }

  return children;
}

export default AdminRoute;
