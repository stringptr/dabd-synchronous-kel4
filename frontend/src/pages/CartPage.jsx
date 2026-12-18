import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import PlaceholderImage from '../components/common/PlaceholderImage';
import LoadingSpinner from '../components/common/LoadingSpinner';
import AlertMessage from '../components/common/AlertMessage';
import { Trash2, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';

export default function CartPage() {
  const { items, loading, error, updateQuantity, removeItem, clearCart, cartTotal, itemCount } = useCart();
  const navigate = useNavigate();

  const handleClear = () => {
    if (window.confirm('Are you sure you want to remove all items from your cart?')) {
      clearCart();
    }
  };

  if (loading && items.length === 0) {
    return <LoadingSpinner text="Loading your shopping cart..." />;
  }

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <div style={{
          maxWidth: '480px',
          margin: '0 auto',
          padding: '40px 24px',
          background: 'transparent',
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'var(--color-surface-alt)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px auto',
            color: 'var(--color-text-muted)'
          }}>
            <ShoppingBag size={32} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '8px' }}>Your Cart is Empty</h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px', fontSize: '0.95rem' }}>
            Looks like you haven't added anything to your cart yet. Explore our products and find great deals!
          </p>
          <Link to="/products" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#ffffff' }}>
            <ShoppingBag size={18} />
            Explore Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '32px 20px' }}>
      <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 700, margin: 0 }}>Shopping Cart</h1>
          <p style={{ color: 'var(--color-text-muted)', margin: '4px 0 0 0', fontSize: '0.95rem' }}>
            You have {itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            type="button"
            onClick={handleClear}
            className="btn btn-outline"
            style={{ fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Trash2 size={16} />
            Empty Cart
          </button>
          <Link
            to="/products"
            className="btn btn-secondary"
            style={{ fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <ArrowLeft size={16} />
            Continue Shopping
          </Link>
        </div>
      </div>

      {error && <AlertMessage type="error" message={error} style={{ marginBottom: '20px' }} />}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 2fr) minmax(300px, 1fr)',
        gap: '32px',
        alignItems: 'start'
      }}>
        {/* Items List */}
        <div style={{
          borderTop: '1px solid var(--color-border)',
          background: 'transparent'
        }}>
          <div style={{
            padding: '16px 12px',
            borderBottom: '1px solid var(--color-border)',
            fontWeight: 600,
            fontSize: '0.875rem',
            color: 'var(--color-text-muted)',
            display: 'grid',
            gridTemplateColumns: '80px 1fr 120px 100px 48px',
            gap: '16px',
            alignItems: 'center'
          }}>
            <span>Item</span>
            <span>Product</span>
            <span style={{ textAlign: 'center' }}>Quantity</span>
            <span style={{ textAlign: 'right' }}>Total</span>
            <span></span>
          </div>

          <div>
            {items.map((item) => {
              const itemPrice = Number(item.unit_price !== undefined ? item.unit_price : (item.price || 0));
              const itemTotal = itemPrice * item.quantity;
              return (
                <div
                  key={item.cart_item_id || item.product_id}
                  style={{
                    padding: '20px',
                    borderBottom: '1px solid var(--color-border-subtle)',
                    display: 'grid',
                    gridTemplateColumns: '80px 1fr 120px 100px 48px',
                    gap: '16px',
                    alignItems: 'center'
                  }}
                >
                  <div style={{ width: '80px', height: '80px', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                    <PlaceholderImage height="100%" label={`P-${item.product_id}`} />
                  </div>

                  <div>
                    <Link
                      to={`/products/${item.product_id}`}
                      style={{
                        fontWeight: 600,
                        color: 'var(--color-text)',
                        textDecoration: 'none',
                        fontSize: '1rem',
                        display: 'block',
                        marginBottom: '4px'
                      }}
                    >
                      {item.product_name || `Product #${item.product_id}`}
                    </Link>
                    <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                      ${itemPrice.toFixed(2)} each
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      disabled={loading || item.quantity <= 1}
                      onClick={() => updateQuantity(item.cart_item_id, item.quantity - 1)}
                      style={{
                        width: '32px',
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--color-border-subtle)',
                        background: 'var(--color-bg)',
                        cursor: item.quantity <= 1 || loading ? 'not-allowed' : 'pointer',
                        fontWeight: 600,
                        color: 'var(--color-text)'
                      }}
                    >
                      -
                    </button>
                    <span style={{ minWidth: '24px', textAlign: 'center', fontWeight: 600, fontSize: '0.95rem' }}>
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => updateQuantity(item.cart_item_id, item.quantity + 1)}
                      style={{
                        width: '32px',
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--color-border-subtle)',
                        background: 'var(--color-bg)',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        fontWeight: 600,
                        color: 'var(--color-text)'
                      }}
                    >
                      +
                    </button>
                  </div>

                  {/* Subtotal */}
                  <div style={{ textAlign: 'right', fontWeight: 700, fontSize: '1rem', color: 'var(--color-text)' }}>
                    ${itemTotal.toFixed(2)}
                  </div>

                  {/* Remove Button */}
                  <div style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => removeItem(item.cart_item_id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--color-danger)',
                        cursor: 'pointer',
                        padding: '6px',
                        borderRadius: 'var(--radius-md)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      title="Remove item"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Summary */}
        <div style={{
          background: 'var(--color-surface-alt)',
          borderRadius: 'var(--radius-md)',
          padding: '24px',
          border: '1px solid var(--color-border)',
          position: 'sticky',
          top: '84px'
        }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px' }}>Order Summary</h2>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.95rem' }}>
            <span style={{ color: 'var(--color-text-muted)' }}>Items Subtotal ({itemCount})</span>
            <span style={{ fontWeight: 600 }}>${cartTotal.toFixed(2)}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', fontSize: '0.95rem' }}>
            <span style={{ color: 'var(--color-text-muted)' }}>Estimated Shipping</span>
            <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>FREE</span>
          </div>

          <div style={{
            borderTop: '1px solid var(--color-border-subtle)',
            paddingTop: '16px',
            marginBottom: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline'
          }}>
            <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>Total</span>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-primary)' }}>
              ${cartTotal.toFixed(2)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '14px',
              fontSize: '1rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              color: '#ffffff'
            }}
          >
            Proceed to Checkout
            <ArrowRight size={18} />
          </button>

          <p style={{
            fontSize: '0.8rem',
            color: 'var(--color-text-muted)',
            textAlign: 'center',
            marginTop: '16px',
            lineHeight: 1.4
          }}>
            * Inventory will be temporarily reserved upon initiating checkout according to backend reservation policy.
          </p>
        </div>
      </div>
    </div>
  );
}
