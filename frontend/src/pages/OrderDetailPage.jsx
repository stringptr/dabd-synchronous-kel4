import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import StatusBadge from '../components/common/StatusBadge';
import CountdownTimer from '../components/common/CountdownTimer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import AlertMessage from '../components/common/AlertMessage';
import {
  ArrowLeft,
  CreditCard,
  XCircle,
  RefreshCw,
  Clock,
  ShieldCheck,
  ReceiptText,
  AlertTriangle,
  Info
} from 'lucide-react';

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const cancelKeyStorageName = `cancel_key_${id}`;

  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    setError('');

    try {
      const [orderData, statusData] = await Promise.all([
        api.orders.get(id),
        api.orders.getPaymentStatus(id).catch((err) => {
          if (err.status === 403) throw err;
          return null;
        }),
      ]);
      setOrder(orderData);
      setPaymentStatus(statusData);
    } catch (err) {
      setError(err.message || 'Failed to load order details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCancelOrder = async () => {
    if (!window.confirm(`Are you sure you want to cancel Order #${id}? Reserved inventory will be released.`)) {
      return;
    }

    setActionMessage(null);
    setIsProcessing(true);

    let key = localStorage.getItem(cancelKeyStorageName);
    if (!key) {
      key = window.crypto && crypto.randomUUID
        ? crypto.randomUUID()
        : 'canc-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
      localStorage.setItem(cancelKeyStorageName, key);
    }

    try {
      await api.orders.cancel(id, 'User cancelled from web UI', key);
      localStorage.removeItem(cancelKeyStorageName);
      setActionMessage({
        type: 'info',
        text: `Order #${id} has been cancelled. Reserved inventory was released.`,
      });
      loadData(true);
    } catch (err) {
      setActionMessage({
        type: 'error',
        text: `Cancellation failed: ${err.message}. You can safely retry.`,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading && !order) {
    return <LoadingSpinner text="Loading order details..." />;
  }

  if (error && !order) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <div style={{
          maxWidth: '560px',
          margin: '0 auto',
          padding: '40px 24px',
          background: 'transparent',
        }}>
          <AlertTriangle size={48} color="var(--color-error)" style={{ margin: '0 auto 16px auto' }} />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' }}>
            {error.includes('denied') || error.includes('Forbidden') ? 'Access Denied' : 'Order Not Found'}
          </h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px', fontSize: '0.95rem' }}>
            {error}
          </p>
          <Link to="/orders" className="btn btn-primary" style={{ color: '#ffffff' }}>
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  const isPending = (order?.status || '').toUpperCase() === 'PENDING';
  const canPay = paymentStatus ? paymentStatus.can_pay : isPending;
  const canCancel = paymentStatus ? paymentStatus.can_cancel : isPending;
  const isExpired = paymentStatus ? paymentStatus.is_expired : false;
  const hasReservationDeadline = Boolean(paymentStatus?.reservation_expires_at);

  return (
    <div className="container" style={{ padding: '32px 20px', maxWidth: '900px' }}>
      <div style={{ marginBottom: '28px' }}>
        <Link
          to="/orders"
          className="btn btn-secondary"
          style={{ fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '20px' }}
        >
          <ArrowLeft size={16} />
          Back to Orders
        </Link>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <h1 style={{ fontSize: '1.875rem', fontWeight: 700, margin: 0 }}>
                Order #{order?.order_id}
              </h1>
              <StatusBadge status={order?.status} />
            </div>
            {order?.created_at && (
              <p style={{ color: 'var(--color-text-muted)', margin: '6px 0 0 0', fontSize: '0.9rem' }}>
                Placed on {new Date(order.created_at).toLocaleString()}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="btn btn-secondary"
            style={{ fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
            Refresh Status
          </button>
        </div>
      </div>

      {actionMessage && (
        <AlertMessage
          type={actionMessage.type}
          message={actionMessage.text}
          style={{ marginBottom: '24px' }}
        />
      )}

      {/* Reservation Status Banner for Pending Orders */}
      {isPending && (
        <div style={{
          background: isExpired
            ? 'rgba(239, 68, 68, 0.06)'
            : hasReservationDeadline
            ? 'rgba(59, 130, 246, 0.06)'
            : 'rgba(100, 116, 139, 0.06)',
          borderRadius: 'var(--radius-lg)',
          padding: '20px 24px',
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {isExpired ? (
              <AlertTriangle size={22} color="var(--color-danger)" />
            ) : hasReservationDeadline ? (
              <Clock size={22} color="var(--color-primary)" />
            ) : (
              <Info size={22} color="var(--color-text-muted)" />
            )}
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                {isExpired
                  ? 'Reservation Expired'
                  : hasReservationDeadline
                  ? 'Active Inventory Hold'
                  : 'Pending Payment'}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                {isExpired
                  ? 'The reservation hold for this order has expired. Inventory has been returned to stock.'
                  : hasReservationDeadline
                  ? 'Authoritative reservation deadline from order service. Complete payment before expiration.'
                  : 'Awaiting payment confirmation. No active expiration deadline is recorded.'}
              </div>
            </div>
          </div>

          {hasReservationDeadline && (
            <CountdownTimer
              expiresAt={paymentStatus.reservation_expires_at}
              initialSeconds={paymentStatus.seconds_remaining}
              onExpire={() => loadData(true)}
            />
          )}
        </div>
      )}

      {/* Action Buttons */}
      {(canPay || canCancel) && (
        <div style={{
          paddingBottom: '24px',
          marginBottom: '24px',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: '1rem' }}>Order Actions</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
              Complete simulated payment or release hold.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            {canPay && (
              <button
                type="button"
                onClick={() => navigate(`/orders/${id}/payment`)}
                disabled={isProcessing || isExpired}
                className="btn btn-primary"
                style={{
                  fontSize: '0.95rem',
                  padding: '10px 20px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontWeight: 600,
                  color: '#ffffff'
                }}
              >
                <CreditCard size={18} />
                Proceed to Payment
              </button>
            )}

            {canCancel && (
              <button
                type="button"
                onClick={handleCancelOrder}
                disabled={isProcessing}
                className="btn btn-danger"
                style={{
                  fontSize: '0.95rem',
                  padding: '10px 18px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <XCircle size={18} />
                Cancel Order
              </button>
            )}
          </div>
        </div>
      )}

      {/* Ordered Items Section */}
      <div style={{
        paddingBottom: '24px',
        marginBottom: '28px',
        borderBottom: '1px solid var(--color-border)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <ReceiptText size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Ordered Items</h2>
        </div>

        <div style={{ borderBottom: '1px solid var(--color-border-subtle)', paddingBottom: '12px' }}>
          {order?.items && order.items.length > 0 ? (
            order.items.map((item, index) => {
              const itemPrice = Number(item.unit_price !== undefined ? item.unit_price : (item.price || 0));
              const itemTotal = itemPrice * (item.quantity || 1);

              return (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '14px 0',
                    borderBottom: index < order.items.length - 1 ? '1px solid var(--color-border-subtle)' : 'none'
                  }}
                >
                  <div>
                    <Link
                      to={`/products/${item.product_id}`}
                      style={{ fontWeight: 600, color: 'var(--color-text-main)', textDecoration: 'none' }}
                    >
                      {item.product_name || `Product #${item.product_id}`}
                    </Link>
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                      Qty: {item.quantity} × ${itemPrice.toFixed(2)}
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                    ${itemTotal.toFixed(2)}
                  </div>
                </div>
              );
            })
          ) : (
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', padding: '12px 0' }}>No item details available.</p>
          )}
        </div>

        <div style={{
          paddingTop: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline'
        }}>
          <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>Total Order Amount</span>
          <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-primary)' }}>
            ${parseFloat(order?.total_amount || 0).toFixed(2)}
          </span>
        </div>
      </div>

      {/* Payment Status & Audit History */}
      <div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={20} color="var(--color-success)" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>
              Payment Status & Audit History
            </h2>
          </div>
        </div>

        {paymentStatus ? (
          <div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '12px',
              padding: '14px 18px',
              background: 'var(--color-surface-alt)',
              borderRadius: 'var(--radius-md)',
              marginBottom: '20px',
              fontSize: '0.9rem'
            }}>
              {isPending && (
                <>
                  <div>Can Pay: <strong>{paymentStatus.can_pay ? 'Yes' : 'No'}</strong></div>
                  <div>Can Cancel: <strong>{paymentStatus.can_cancel ? 'Yes' : 'No'}</strong></div>
                  <div>Reservation Expired: <strong>{paymentStatus.is_expired ? 'Yes' : 'No'}</strong></div>
                </>
              )}
              {paymentStatus.payment && (
                <div>
                  Payment Record:{' '}
                  <strong style={{ color: 'var(--color-success)' }}>
                    {paymentStatus.payment.status} (${parseFloat(paymentStatus.payment.amount).toFixed(2)})
                  </strong>
                </div>
              )}
              {paymentStatus.payment?.method && (
                <div>
                  Payment Method: <strong>{paymentStatus.payment.method}</strong>
                </div>
              )}
              {!isPending && !paymentStatus.payment && (
                <div>
                  Order Status: <strong>{order?.status || paymentStatus.order_status}</strong>
                </div>
              )}
            </div>

            {paymentStatus.payment_attempts && paymentStatus.payment_attempts.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table className="table" style={{ fontSize: '0.875rem' }}>
                  <thead>
                    <tr>
                      <th>Attempt ID</th>
                      <th>Method</th>
                      <th>Simulated</th>
                      <th>Status</th>
                      <th>Stage</th>
                      <th>Details / Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentStatus.payment_attempts.map((att) => (
                      <tr key={att.attempt_id}>
                        <td>#{att.attempt_id}</td>
                        <td>{att.method}</td>
                        <td>
                          <code>{att.simulated_outcome}</code>
                        </td>
                        <td>
                          <StatusBadge status={att.status} />
                        </td>
                        <td>{att.stage}</td>
                        <td style={{ color: att.failure_code ? 'var(--color-error)' : 'var(--color-text-muted)' }}>
                          {att.failure_code ? `${att.failure_code}: ${att.failure_reason || ''}` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', margin: 0 }}>
                No payment attempts recorded for this order yet.
              </p>
            )}
          </div>
        ) : (
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            Payment details not available.
          </p>
        )}
      </div>
    </div>
  );
}
