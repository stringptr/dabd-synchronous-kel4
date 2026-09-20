import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api } from '../api/client';
import AlertMessage from '../components/common/AlertMessage';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { ShieldCheck, Clock, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const storageKey = user ? `checkout_key_${user.id}` : 'checkout_key';

  const [checkoutKey, setCheckoutKey] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Initialize or restore persisted idempotency key
  useEffect(() => {
    let existingKey = localStorage.getItem(storageKey);
    if (!existingKey) {
      existingKey = window.crypto && crypto.randomUUID
        ? crypto.randomUUID()
        : 'chk-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
      localStorage.setItem(storageKey, existingKey);
    }
    setCheckoutKey(existingKey);
  }, [storageKey]);

  const handleResetKey = () => {
    if (window.confirm(
      'Warning: Resetting your checkout key may abandon an in-flight checkout. If your order was processed, resetting may result in a duplicate order on your next attempt. Are you sure you want to reset?'
    )) {
      const newKey = window.crypto && crypto.randomUUID
        ? crypto.randomUUID()
        : 'chk-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
      localStorage.setItem(storageKey, newKey);
      setCheckoutKey(newKey);
      setError('');
    }
  };

  const handleConfirmCheckout = async () => {
    if (!checkoutKey) return;
    setError('');
    setIsProcessing(true);

    try {
      const result = await api.checkout.create(checkoutKey);

      // Successfully processed: clear persisted key
      localStorage.removeItem(storageKey);
      
      // Clear frontend cart state
      await clearCart();

      const orderId = result.order_id || (result.order && result.order.order_id);
      setSuccessMsg(`Order #${orderId || ''} created successfully! Redirecting to payment...`);

      // Navigate to payment page for this order
      setTimeout(() => {
        if (orderId) {
          navigate(`/orders/${orderId}/payment`);
        } else {
          navigate('/orders');
        }
      }, 1200);
    } catch (err) {
      // Retain the idempotency key in localStorage so the user can safely retry or inspect
      setError(err.message || 'Checkout failed. You can safely retry with the same idempotency key.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0 && !isProcessing && !successMsg) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <div style={{
          maxWidth: '480px',
          margin: '0 auto',
          padding: '40px 24px',
          background: 'transparent',
        }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '8px' }}>No Items to Checkout</h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px', fontSize: '0.95rem' }}>
            Your cart is currently empty. Please add items to your cart before proceeding to checkout.
          </p>
          <Link to="/products" className="btn btn-primary" style={{ color: '#ffffff' }}>
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '32px 20px', maxWidth: '860px' }}>
      <div style={{ marginBottom: '28px' }}>
        <Link
          to="/cart"
          className="btn btn-secondary"
          style={{ fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '20px' }}
        >
          <ArrowLeft size={16} />
          Back to Cart
        </Link>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 700, margin: 0 }}>Review & Checkout</h1>
        <p style={{ color: 'var(--color-text-muted)', margin: '4px 0 0 0', fontSize: '0.95rem' }}>
          Please review your items and confirm your order.
        </p>
      </div>

      {error && (
        <AlertMessage
          type="error"
          message={error}
          style={{ marginBottom: '24px' }}
        />
      )}

      {successMsg && (
        <AlertMessage
          type="success"
          message={successMsg}
          style={{ marginBottom: '24px' }}
        />
      )}

      {/* Items Summary (Flat layout) */}
      <div style={{
        paddingBottom: '24px',
        marginBottom: '24px',
        borderBottom: '1px solid var(--color-border)'
      }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '18px' }}>Items in Order</h2>
        <div style={{ borderBottom: '1px solid var(--color-border-subtle)', paddingBottom: '14px' }}>
          {items.map((item) => {
            const itemPrice = Number(item.unit_price !== undefined ? item.unit_price : (item.price || 0));
            const itemTotal = itemPrice * (item.quantity || 1);
            return (
              <div
                key={item.cart_item_id || item.product_id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 0',
                  borderBottom: '1px solid var(--color-border-subtle)'
                }}
              >
                <div>
                  <span style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                    {item.product_name || `Product #${item.product_id}`}
                  </span>
                  <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginLeft: '10px' }}>
                    × {item.quantity}
                  </span>
                </div>
                <span style={{ fontWeight: 600 }}>
                  ${itemTotal.toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>

        <div style={{ paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>Total Due</span>
          <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-primary)' }}>
            ${cartTotal.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Authoritative Reservation & Idempotency Notice */}
      <div style={{
        background: 'rgba(59, 130, 246, 0.05)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px 24px',
        marginBottom: '24px'
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
          <Clock size={22} color="var(--color-primary)" style={{ marginTop: '2px', flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--color-primary)', marginBottom: '4px' }}>
              Authoritative Inventory Reservation
            </div>
            <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
              Confirming checkout reserves inventory and establishes an authoritative hold deadline. You will then proceed to complete payment before the reservation expires.
            </p>
          </div>
        </div>

        {checkoutKey && (
          <div style={{
            marginTop: '16px',
            paddingTop: '14px',
            borderTop: '1px solid rgba(59, 130, 246, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            fontSize: '0.8rem',
            color: 'var(--color-text-muted)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={16} color="var(--color-success)" />
              <span>Idempotency Key: <code style={{ fontSize: '0.8rem' }}>{checkoutKey.substring(0, 18)}...</code></span>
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
      </div>

      {/* Confirmation Actions */}
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        <button
          type="button"
          onClick={handleConfirmCheckout}
          disabled={isProcessing || !checkoutKey || items.length === 0}
          className="btn btn-primary"
          style={{
            flex: 1,
            padding: '16px',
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
              Reserving Inventory & Placing Order...
            </>
          ) : (
            <>
              <CheckCircle2 size={20} />
              Confirm Checkout (${cartTotal.toFixed(2)})
            </>
          )}
        </button>
      </div>
    </div>
  );
}
