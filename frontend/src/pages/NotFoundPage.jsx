import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ShoppingBag, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
      <div style={{
        maxWidth: '520px',
        margin: '0 auto',
        padding: '48px 32px',
        background: 'transparent',
      }}>
        <div style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          background: 'rgba(59, 130, 246, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 24px auto',
          color: 'var(--color-primary)'
        }}>
          <Compass size={36} />
        </div>

        <h1 style={{ fontSize: '3rem', fontWeight: 800, margin: '0 0 8px 0', color: 'var(--color-primary)' }}>
          404
        </h1>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '12px' }}>
          Page Not Found
        </h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: 1.5, marginBottom: '32px' }}>
          The page you requested could not be found. It may have been moved, deleted, or the URL might be incorrect.
        </p>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            to="/products"
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#ffffff' }}
          >
            <ShoppingBag size={18} />
            Browse Products
          </Link>
          <Link
            to="/"
            className="btn btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
