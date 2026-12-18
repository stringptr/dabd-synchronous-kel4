import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import StatusBadge from '../components/common/StatusBadge';
import CountdownTimer from '../components/common/CountdownTimer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import AlertMessage from '../components/common/AlertMessage';
import {
  CreditCard,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Clock,
  ExternalLink,
  Info
} from 'lucide-react';

export default function PaymentPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState('Credit Card');
  const [simulatedOutcome, setSimulatedOutcome] = useState('SUCCESS');
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);

  const storageKey = `pay_key_${id}`;
  const [payKey, setPayKey] = useState('');

  // Persisted idempotency key
  useEffect(() => {
    let existingKey = localStorage.getItem(storageKey);
    if (!existingKey) {
      existingKey = window.crypto && crypto.randomUUID
        ? crypto.randomUUID()
        : 'pay-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
      localStorage.setItem(storageKey, existingKey);
    }
    setPayKey(existingKey);
  }, [storageKey]);

  const loadData = useCallback(async () => {
    setLoading(true);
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
      setActionMessage({
        type: 'error',
        text: err.message || 'Failed to load order for payment',
      });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleResetKey = () => {
    if (window.confirm(
      "Warning: Resetting your payment key may abandon an in-flight payment confirmation. If the previous payment succeeded or is being reconciled, resetting could result in duplicate charges on retry. Are you sure you want to reset?"
    )) {
      const newKey = window.crypto && crypto.randomUUID
        ? crypto.randomUUID()
        : 'pay-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
      localStorage.setItem(storageKey, newKey);
      setPayKey(newKey);
      setActionMessage(null);
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!payKey) return;

    setActionMessage(null);
    setIsProcessing(true);

    try {
      const result = await api.orders.pay(
        id,
        { method, simulatedOutcome },
        payKey
      );

      // On verified success, clear the key from storage
      localStorage.removeItem(storageKey);

      setActionMessage({
        type: 'success',
        text: `Payment of $${parseFloat(result.amount).toFixed(2)} completed successfully via ${result.method}! Order #${id} is now Paid.`,
      });

      // Reload order and payment status
      await loadData();

      // Redirect to Order Detail after a short delay
      setTimeout(() => {
        navigate(`/orders/${id}`);
      }, 1500);
    } catch (err) {
      const failureReason = err.data?.detail?.failure_reason || err.data?.detail?.message || err.message;
      const failureCode = err.data?.detail?.failure_code;

      if (err.status === 402 || failureCode === 'CARD_DECLINED') {
        setActionMessage({
          type: 'error',
          text: `Payment Declined: ${failureReason}. You can retry with the same key or change details.`,
        });
      } else if (err.status === 503 || failureCode === 'SIMULATED_TIMEOUT') {
        // Retain key!
        setActionMessage({
          type: 'warning',
          text: `Payment Timeout: Confirmation is in-flight/uncertain. The system will reconcile it automatically, or you can safely retry with the same key.`,
        });
      } else {
        setActionMessage({
          type: 'error',
          text: `Payment Error (${err.status || 500}): ${failureReason}. You can safely retry with the same key.`,
        });
      }
      // Refresh status details in background to see any recorded attempt
      try {
        const refreshedStatus = await api.orders.getPaymentStatus(id);
        setPaymentStatus(refreshedStatus);
      } catch {
        // ignore
      }
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading && !order && !paymentStatus) {
    return <LoadingSpinner text="Preparing payment checkout..." />;
  }

  const currentStatus = (order?.status || paymentStatus?.order_status || '').toUpperCase();
  const currentTotal = order?.total_amount ?? paymentStatus?.total_amount ?? 0;
  const isPaid = currentStatus === 'PAID';
  const isCancelled = currentStatus === 'CANCELLED';
  const isExpired = paymentStatus ? paymentStatus.is_expired : false;
  const hasReservationDeadline = Boolean(paymentStatus?.reservation_expires_at);
  const canPay = paymentStatus ? paymentStatus.can_pay : !isPaid && !isCancelled && !isExpired;

  if (isPaid) {
    return (
      <div className="container" style={{ padding: '60px 20px', maxWidth: '640px', textAlign: 'center' }}>
        <div style={{
          padding: '40px 24px',
          background: 'transparent',
        }}>
          <CheckCircle2 size={56} color="var(--color-success)" style={{ margin: '0 auto 16px auto' }} />
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '8px' }}>Order Already Paid</h1>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px', fontSize: '0.95rem' }}>
            Order #{id} has already been paid and confirmed. No additional payment is required.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to={`/orders/${id}`} className="btn btn-primary" style={{ color: '#ffffff' }}>
              View Order Details
            </Link>
            <Link to="/products" className="btn btn-secondary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isCancelled) {
    return (
      <div className="container" style={{ padding: '60px 20px', maxWidth: '640px', textAlign: 'center' }}>
        <div style={{
          padding: '40px 24px',
          background: 'transparent',
        }}>
          <AlertTriangle size={56} color="var(--color-error)" style={{ margin: '0 auto 16px auto' }} />
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '8px' }}>Order Cancelled</h1>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px', fontSize: '0.95rem' }}>
            Order #{id} was cancelled and the reserved inventory has been released.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/orders" className="btn btn-primary" style={{ color: '#ffffff' }}>
              Back to My Orders
            </Link>
            <Link to="/products" className="btn btn-secondary">
              Browse Catalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '32px 20px', maxWidth: '680px' }}>
      <div style={{ marginBottom: '28px' }}>
        <Link
          to={`/orders/${id}`}
          className="btn btn-secondary"
          style={{ fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '20px' }}
        >
          <ArrowLeft size={16} />
          Back to Order Details
        </Link>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 700, margin: 0 }}>
          Complete Payment
        </h1>
        <p style={{ color: 'var(--color-text-muted)', margin: '4px 0 0 0', fontSize: '0.95rem' }}>
          Simulated payment gateway for Order #{id}
        </p>
      </div>

      {actionMessage && (
        <AlertMessage
          type={actionMessage.type}
          message={actionMessage.text}
          style={{ marginBottom: '24px' }}
        />
      )}

      {/* Reservation Status Alert */}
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
                ? 'The reservation hold for this order has expired.'
                : hasReservationDeadline
                ? 'Inventory is held while you complete payment.'
                : 'Awaiting payment. No active expiration deadline is recorded.'}
            </div>
          </div>
        </div>

        {hasReservationDeadline && (
          <CountdownTimer
            expiresAt={paymentStatus.reservation_expires_at}
            initialSeconds={paymentStatus.seconds_remaining}
            onExpire={() => loadData()}
          />
        )}
      </div>

      {/* Payment Form Section (Flat layout) */}
      <div style={{
        padding: '24px 0',
        marginBottom: '24px',
        borderBottom: '1px solid var(--color-border)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          paddingBottom: '20px',
          borderBottom: '1px solid var(--color-border-subtle)',
          marginBottom: '24px'
        }}>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
              Amount Due
            </span>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-primary)', marginTop: '2px' }}>
              ${parseFloat(currentTotal || 0).toFixed(2)}
            </div>
          </div>
          <StatusBadge status={currentStatus || 'Pending'} />
        </div>

        <form onSubmit={handlePay}>
          <div className="form-group" style={{ marginBottom: '22px' }}>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', fontSize: '0.95rem' }}>
              Payment Method
            </label>
            <select
              className="input"
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              disabled={isProcessing || isExpired}
              style={{ width: '100%', padding: '10px 12px', fontSize: '1rem' }}
            >
              <option value="Credit Card">Credit Card</option>
              <option value="PayPal">PayPal</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Gift Card">Gift Card</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: '26px' }}>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', fontSize: '0.95rem' }}>
              Simulated Outcome
            </label>
            <select
              className="input"
              value={simulatedOutcome}
              onChange={(e) => setSimulatedOutcome(e.target.value)}
              disabled={isProcessing || isExpired}
              style={{ width: '100%', padding: '10px 12px', fontSize: '1rem' }}
            >
              <option value="SUCCESS">SUCCESS (Authorized & Confirmed)</option>
              <option value="DECLINE">DECLINE (Simulate Card Declined)</option>
              <option value="TIMEOUT">TIMEOUT (Simulate Network Drop / Recovery)</option>
            </select>
            <small style={{ color: 'var(--color-text-muted)', display: 'block', marginTop: '6px', fontSize: '0.8rem' }}>
              Choose a simulation mode to test real-time failure handling and idempotent reconciliation.
            </small>
          </div>

          {/* Idempotency Key Status */}
          {payKey && (
            <div style={{
              padding: '12px 16px',
              background: 'var(--color-bg)',
              borderRadius: 'var(--radius-md)',
              marginBottom: '26px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px',
              fontSize: '0.8rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={16} color="var(--color-success)" />
                <span>Idempotency Key: <code style={{ fontSize: '0.8rem' }}>{payKey.substring(0, 18)}...</code></span>
              </div>
              <button
                type="button"
                onClick={handleResetKey}
                disabled={isProcessing}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-text-muted)',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  textDecoration: 'underline',
                  padding: 0
                }}
              >
                Reset Key
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isProcessing || isExpired || !canPay}
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '14px',
              fontSize: '1.05rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              color: '#ffffff'
            }}
          >
            {isProcessing ? (
              <>
                <LoadingSpinner size={20} />
                Processing Payment...
              </>
            ) : isExpired ? (
              'Hold Expired - Cannot Pay'
            ) : (
              <>
                <CreditCard size={20} />
                {payKey ? 'Pay Now / Retry' : 'Pay Now'} (${parseFloat(currentTotal || 0).toFixed(2)})
              </>
            )}
          </button>
        </form>
      </div>

      {/* Quick link back */}
      <div style={{ textAlign: 'center' }}>
        <Link
          to={`/orders/${id}`}
          style={{ fontSize: '0.9rem', color: 'var(--color-primary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
        >
          View Full Order & Payment History
          <ExternalLink size={14} />
        </Link>
      </div>
    </div>
  );
}
