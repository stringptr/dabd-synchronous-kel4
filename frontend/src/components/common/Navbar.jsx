import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, ShoppingCart, PackageCheck, ShieldCheck, LogOut, LogIn, Menu, X, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogoutClick = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `nav-item ${isActive ? 'nav-item-active' : ''}`;

  return (
    <header className="navbar-header">
      <div className="container navbar-container">
        {/* Brand Logo */}
        <Link to="/" className="navbar-brand">
          <div className="brand-icon">
            <ShoppingBag size={20} color="#ffffff" strokeWidth={2.2} />
          </div>
          <span className="brand-text">UMKM Tumbuh</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="navbar-nav desktop-nav">
          <NavLink to="/products" className={navLinkClass}>
            Shop
          </NavLink>

          {isAuthenticated && (
            <NavLink to="/orders" className={navLinkClass}>
              <PackageCheck size={18} />
              My Orders
            </NavLink>
          )}

          {isAdmin && (
            <NavLink to="/admin/products" className={navLinkClass}>
              <ShieldCheck size={18} />
              Admin
            </NavLink>
          )}
        </nav>

        {/* Right Actions */}
        <div className="navbar-actions desktop-nav">
          {isAuthenticated && (
            <NavLink to="/cart" className="cart-badge-btn" aria-label="Shopping Cart">
              <ShoppingCart size={20} />
              {cart.total_items > 0 && (
                <span className="cart-count-pill">{cart.total_items}</span>
              )}
            </NavLink>
          )}

          {isAuthenticated ? (
            <div className="user-dropdown">
              <div className="user-pill">
                <User size={16} />
                <span className="user-name">
                  {user?.first_name} {user?.last_name}
                </span>
                {isAdmin && <span className="admin-chip">Admin</span>}
              </div>
              <button
                type="button"
                onClick={handleLogoutClick}
                className="btn btn-secondary btn-sm"
                title="Log out"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <Link to="/login" className="btn btn-secondary btn-sm">
                <LogIn size={16} /> Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" style={{ color: '#ffffff', textDecoration: 'none' }}>
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-drawer">
          <div className="container mobile-drawer-inner">
            <NavLink to="/products" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              Shop Catalog
            </NavLink>

            {isAuthenticated && (
              <>
                <NavLink to="/cart" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
                  <ShoppingCart size={18} /> Cart ({cart.total_items || 0})
                </NavLink>
                <NavLink to="/orders" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
                  <PackageCheck size={18} /> My Orders
                </NavLink>
              </>
            )}

            {isAdmin && (
              <NavLink to="/admin/products" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
                <ShieldCheck size={18} /> Admin Products
              </NavLink>
            )}

            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-4)', marginTop: 'var(--space-2)' }}>
              {isAuthenticated ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                    Signed in as: <strong>{user?.email}</strong>
                  </div>
                  <button type="button" onClick={handleLogoutClick} className="btn btn-secondary btn-sm" style={{ width: '100%' }}>
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  <Link to="/login" className="btn btn-secondary btn-sm" onClick={() => setMobileMenuOpen(false)}>
                    Log In
                  </Link>
                  <Link to="/register" className="btn btn-primary btn-sm" style={{ color: '#ffffff', textDecoration: 'none' }} onClick={() => setMobileMenuOpen(false)}>
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .navbar-header {
          position: sticky;
          top: 0;
          z-index: 50;
          background: var(--color-surface);
          border-bottom: 1px solid var(--color-border);
          box-shadow: none;
        }
        .navbar-container {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 64px;
        }
        .navbar-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: var(--color-text-main);
          font-weight: 700;
          font-size: 1.25rem;
          letter-spacing: -0.02em;
        }
        .brand-icon {
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .brand-text {
          color: var(--color-text-main);
          line-height: 1;
        }
        .navbar-nav {
          display: flex;
          align-items: center;
          gap: var(--space-6);
        }
        .nav-item {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--font-size-sm);
          font-weight: 500;
          color: var(--color-text-secondary);
          text-decoration: none;
          padding: 6px 10px;
          border-radius: var(--radius-md);
          transition: all 0.15s ease;
        }
        .nav-item:hover {
          color: var(--color-primary);
          background-color: var(--color-surface-alt);
        }
        .nav-item-active {
          color: var(--color-primary) !important;
          font-weight: 700;
          background-color: var(--color-primary-light);
        }
        .navbar-actions {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }
        .navbar-actions .btn-primary,
        .navbar-actions .btn-primary:link,
        .navbar-actions .btn-primary:visited,
        .mobile-drawer .btn-primary,
        .mobile-drawer .btn-primary:link,
        .mobile-drawer .btn-primary:visited {
          background-color: var(--color-primary) !important;
          color: #ffffff !important;
          border-color: var(--color-primary) !important;
          text-decoration: none !important;
        }
        .navbar-actions .btn-primary:hover,
        .navbar-actions .btn-primary:focus,
        .navbar-actions .btn-primary:active,
        .mobile-drawer .btn-primary:hover,
        .mobile-drawer .btn-primary:focus,
        .mobile-drawer .btn-primary:active {
          background-color: var(--color-primary-hover) !important;
          border-color: var(--color-primary-hover) !important;
          color: #ffffff !important;
          text-decoration: none !important;
        }
        .cart-badge-btn {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: var(--radius-full);
          color: var(--color-text-main);
          background: var(--color-surface-alt);
          text-decoration: none;
          transition: background 0.15s ease;
        }
        .cart-badge-btn:hover {
          background: var(--color-primary-light);
          color: var(--color-primary);
        }
        .cart-count-pill {
          position: absolute;
          top: -3px;
          right: -3px;
          background: var(--color-primary);
          color: var(--color-text-inverse);
          font-size: 11px;
          font-weight: 700;
          min-width: 18px;
          height: 18px;
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 4px;
        }
        .user-dropdown {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }
        .user-pill {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: var(--font-size-sm);
          color: var(--color-text-main);
          padding: 4px 8px;
          background: var(--color-surface-alt);
          border-radius: var(--radius-full);
        }
        .admin-chip {
          background: #fee2e2;
          color: #b91c1c;
          font-size: 10px;
          font-weight: 700;
          padding: 1px 6px;
          border-radius: var(--radius-full);
          text-transform: uppercase;
        }
        .mobile-menu-btn {
          display: none;
          background: none;
          border: none;
          color: var(--color-text-main);
          cursor: pointer;
        }
        .mobile-drawer {
          display: none;
          background: var(--color-surface);
          border-bottom: 1px solid var(--color-border);
          box-shadow: var(--shadow-md);
          padding: var(--space-4) 0;
        }
        .mobile-drawer-inner {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        @media (max-width: 768px) {
          .desktop-nav {
            display: none !important;
          }
          .mobile-menu-btn {
            display: block;
          }
          .mobile-drawer {
            display: block;
          }
        }
      `}</style>
    </header>
  );
}

export default Navbar;
