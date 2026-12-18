import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import AlertMessage from '../components/common/AlertMessage';
import { Package, RefreshCw, ArrowRight, CreditCard, Eye } from 'lucide-react';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.orders.list();
      // Ensure sorted by order_id descending or created_at descending
      const sorted = Array.isArray(data)
        ? [...data].sort((a, b) => (b.order_id || 0) - (a.order_id || 0))
        : [];
      setOrders(sorted);
    } catch (err) {
      setError(err.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = orders.filter((order) => {
    if (statusFilter === 'ALL') return true;
    return (order.status || '').toUpperCase() === statusFilter;
  });

  const counts = {
    ALL: orders.length,
    PENDING: orders.filter((o) => (o.status || '').toUpperCase() === 'PENDING').length,
    PAID: orders.filter((o) => (o.status || '').toUpperCase() === 'PAID').length,
    CANCELLED: orders.filter((o) => (o.status || '').toUpperCase() === 'CANCELLED').length,
  };

  return (
    <div className="container" style={{ padding: '32px 20px' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 700, margin: 0 }}>My Orders</h1>
          <p style={{ color: 'var(--color-text-muted)', margin: '4px 0 0 0', fontSize: '0.95rem' }}>
            View your order history, track status, and complete pending payments.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          disabled={loading}
          className="btn btn-secondary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}
        >
          <RefreshCw size={16} className={loading ? 'spin' : ''} />
          Refresh Orders
        </button>
      </div>

      {error && <AlertMessage type="error" message={error} style={{ marginBottom: '20px' }} />}

      {/* Filter Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        borderBottom: '1px solid var(--color-border)',
        marginBottom: '24px',
        overflowX: 'auto',
        paddingBottom: '4px'
      }}>
        {['ALL', 'PENDING', 'PAID', 'CANCELLED'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            style={{
              padding: '8px 16px',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.9rem',
              color: statusFilter === tab ? 'var(--color-primary)' : 'var(--color-text-muted)',
              borderBottom: statusFilter === tab ? '2px solid var(--color-primary)' : '2px solid transparent',
              borderRadius: '0',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all var(--transition-fast)'
            }}
          >
            <span>{tab.charAt(0) + tab.slice(1).toLowerCase()}</span>
            <span style={{
              fontSize: '0.75rem',
              padding: '2px 6px',
              borderRadius: 'var(--radius-full)',
              background: statusFilter === tab ? 'rgba(59, 130, 246, 0.15)' : 'var(--color-bg)',
              color: statusFilter === tab ? 'var(--color-primary)' : 'var(--color-text-muted)'
            }}>
              {counts[tab] || 0}
            </span>
          </button>
        ))}
      </div>

      {loading && orders.length === 0 ? (
        <LoadingSpinner text="Loading orders..." />
      ) : filteredOrders.length === 0 ? (
        <div style={{
          padding: '60px 20px',
          textAlign: 'center',
          background: 'transparent',
        }}>
          <Package size={48} color="var(--color-text-muted)" style={{ margin: '0 auto 16px auto' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '8px' }}>No Orders Found</h3>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '20px', fontSize: '0.9rem' }}>
            {statusFilter === 'ALL'
              ? "You haven't placed any orders yet."
              : `No orders currently matching "${statusFilter.toLowerCase()}" status.`}
          </p>
          <Link to="/products" className="btn btn-primary" style={{ color: '#ffffff' }}>
            Explore Store Catalog
          </Link>
        </div>
      ) : (
        <div style={{ borderTop: '1px solid var(--color-border)' }}>
          {filteredOrders.map((order) => {
            const isPending = (order.status || '').toUpperCase() === 'PENDING';
            const itemCount = (order.items && order.items.length) || 0;

            return (
              <div
                key={order.order_id}
                style={{
                  padding: '20px 0',
                  borderBottom: '1px solid var(--color-border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px',
                  background: 'transparent'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                      Order #{order.order_id}
                    </span>
                    <StatusBadge status={order.status} />
                  </div>

                  <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                    <span>{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
                    {order.created_at && (
                      <span>Placed: {new Date(order.created_at).toLocaleString()}</span>
                    )}
                    {order.items && order.items.length > 0 && (
                      <span style={{ color: 'var(--color-text-muted)' }}>
                        (Products: {order.items.map((i) => `#${i.product_id} × ${i.quantity}`).join(', ')})
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Total Amount</div>
                    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-text-main)' }}>
                      ${parseFloat(order.total_amount || 0).toFixed(2)}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {isPending && (
                      <Link
                        to={`/orders/${order.order_id}/payment`}
                        className="btn btn-primary"
                        style={{
                          fontSize: '0.875rem',
                          padding: '8px 16px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontWeight: 600,
                          color: '#ffffff'
                        }}
                      >
                        <CreditCard size={16} />
                        Pay Now
                      </Link>
                    )}

                    <Link
                      to={`/orders/${order.order_id}`}
                      className="btn btn-secondary"
                      style={{
                        fontSize: '0.875rem',
                        padding: '8px 16px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <Eye size={16} />
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
