import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer style={{
      background: 'var(--color-surface)',
      borderTop: '1px solid var(--color-border-subtle)',
      marginTop: 'auto',
      padding: '36px 0 28px 0'
    }}>
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '20px'
        }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--color-text)' }}>
              UMKM Tumbuh
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', margin: 0 }}>
              Belanja mudah, nyaman, dan praktis.
            </p>
          </div>

          <nav style={{ display: 'flex', gap: '24px', fontSize: '0.9rem', fontWeight: 500 }}>
            <Link
              to="/products"
              style={{ color: 'var(--color-text-muted)', textDecoration: 'none', transition: 'color var(--transition-fast)' }}
            >
              Catalog
            </Link>
            <Link
              to="/cart"
              style={{ color: 'var(--color-text-muted)', textDecoration: 'none', transition: 'color var(--transition-fast)' }}
            >
              Cart
            </Link>
            <Link
              to="/orders"
              style={{ color: 'var(--color-text-muted)', textDecoration: 'none', transition: 'color var(--transition-fast)' }}
            >
              Orders
            </Link>
          </nav>
        </div>

        <div style={{
          borderTop: '1px solid var(--color-border-subtle)',
          paddingTop: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          fontSize: '0.8rem',
          color: 'var(--color-text-muted)'
        }}>
          <div>&copy; 2026 UMKM Tumbuh. All rights reserved.</div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
