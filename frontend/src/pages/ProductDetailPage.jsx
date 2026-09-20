import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Zap, Check, AlertCircle, RotateCcw } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { PlaceholderImage } from '../components/common/PlaceholderImage';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { AlertMessage } from '../components/common/AlertMessage';

export function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [successNotice, setSuccessNotice] = useState('');

  // Scoped Buy Now Idempotency Key
  const [buyKey, setBuyKey] = useState(() => {
    try {
      const saved = localStorage.getItem(`buy_keys_${user?.user_id || 'anon'}`);
      const parsed = saved ? JSON.parse(saved) : {};
      return parsed[id] || '';
    } catch {
      return '';
    }
  });

  const saveBuyKey = (key) => {
    setBuyKey(key);
    try {
      const saved = localStorage.getItem(`buy_keys_${user?.user_id || 'anon'}`);
      const parsed = saved ? JSON.parse(saved) : {};
      if (key) {
        parsed[id] = key;
      } else {
        delete parsed[id];
      }
      localStorage.setItem(`buy_keys_${user?.user_id || 'anon'}`, JSON.stringify(parsed));
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    async function fetchProduct() {
      setLoading(true);
      setError('');
      try {
        const data = await api.products.get(id);
        setProduct(data);
      } catch (err) {
        setError(err.message || 'Product not found.');
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [id]);

  const inStock = product && product.total_stock > 0;
  const maxAvailable = product?.total_stock || 0;

  const handleAddToCart = async () => {
    if (!inStock || isAdding) return;
    setIsAdding(true);
    try {
      await addToCart(product.product_id, quantity);
      setSuccessNotice(`Added ${quantity} item(s) to your cart!`);
      setTimeout(() => setSuccessNotice(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to add item to cart.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!window.confirm(`Place an immediate order for ${quantity} unit(s)? You will proceed to payment.`)) {
      return;
    }

    const key =
      buyKey ||
      (window.crypto?.randomUUID
        ? window.crypto.randomUUID()
        : `buy-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`);

    saveBuyKey(key);

    try {
      setError('');
      const order = await api.orders.directBuy(product.product_id, quantity, key);
      saveBuyKey(''); // Clear on success
      navigate(`/orders/${order.order_id}/payment`);
    } catch (err) {
      setError(`Buy Now failed: ${err.message}. You can retry with the same key.`);
    }
  };

  const handleResetBuyKey = () => {
    if (
      window.confirm(
        'Warning: Resetting your order key may abandon an in-flight order. If your order was processed, resetting may result in a duplicate order on your next attempt. Are you sure you want to reset?'
      )
    ) {
      saveBuyKey('');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading product details..." />;
  }

  if (error || !product) {
    return (
      <div className="container" style={{ maxWidth: '600px', textAlign: 'center', padding: 'var(--space-12) 0' }}>
        <AlertMessage type="error" message={error || 'Product not found'} />
        <Link to="/products" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '960px' }}>
      {/* Breadcrumb / Back Link */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <Link
          to="/products"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: 'var(--font-size-sm)',
            fontWeight: 500,
            color: 'var(--color-text-secondary)',
          }}
        >
          <ArrowLeft size={16} /> Back to Products Catalog
        </Link>
      </div>

      {successNotice && <AlertMessage type="success" message={successNotice} onClose={() => setSuccessNotice('')} />}
      {error && <AlertMessage type="error" message={error} onClose={() => setError('')} />}
      <div style={{ padding: 'var(--space-2) 0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-8)' }}>
          {/* Left: Product Placeholder Image */}
          <div>
            <PlaceholderImage
              name={product.name}
              categoryId={product.category_id}
              height="320px"
            />
          </div>

          {/* Right: Info & Actions */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h1 style={{ fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--space-2)' }}>
              {product.name}
            </h1>

            <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-primary)', marginBottom: 'var(--space-4)' }}>
              ${parseFloat(product.price).toFixed(2)}
            </div>

            <div style={{ marginBottom: 'var(--space-4)' }}>
              {inStock ? (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: 'var(--font-size-sm)',
                    fontWeight: 600,
                    color: 'var(--status-paid-text)',
                    backgroundColor: 'var(--status-paid-bg)',
                    padding: '4px 12px',
                    borderRadius: 'var(--radius-full)',
                  }}
                >
                  <Check size={14} /> In Stock ({product.total_stock} units available)
                </span>
              ) : (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: 'var(--font-size-sm)',
                    fontWeight: 600,
                    color: 'var(--status-cancelled-text)',
                    backgroundColor: 'var(--status-cancelled-bg)',
                    padding: '4px 12px',
                    borderRadius: 'var(--radius-full)',
                  }}
                >
                  <AlertCircle size={14} /> Out of Stock
                </span>
              )}
            </div>

            {/* Description from API (authentic, not fabricated) */}
            <div style={{ marginBottom: 'var(--space-6)', flex: 1 }}>
              <h4 style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-2)' }}>
                Description
              </h4>
              <p style={{ color: 'var(--color-text-main)', whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                {product.description || 'No description provided for this product in catalog.'}
              </p>
            </div>

            {/* Quantity Selector & Purchase Actions */}
            <div style={{ borderTop: '1px solid var(--color-border-subtle)', paddingTop: 'var(--space-5)' }}>
              {inStock && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
                  <label htmlFor="qty-select" style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>
                    Quantity:
                  </label>
                  <select
                    id="qty-select"
                    className="form-select"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value, 10))}
                    style={{ width: '80px', padding: '6px 10px' }}
                  >
                    {Array.from({ length: Math.min(10, maxAvailable) }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={handleAddToCart}
                  disabled={!inStock || isAdding}
                  style={{ flex: '1 1 180px' }}
                >
                  <ShoppingCart size={18} />
                  {isAdding ? 'Adding...' : 'Add to Cart'}
                </button>

                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={handleBuyNow}
                  disabled={!inStock}
                  style={{ flex: '1 1 180px', color: '#ffffff' }}
                >
                  <Zap size={18} />
                  {buyKey ? 'Retry Buy Now' : 'Buy Now'}
                </button>
              </div>

              {buyKey && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '6px', marginTop: 'var(--space-2)' }}>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Idempotency key active</span>
                  <button
                    type="button"
                    className="btn-link"
                    onClick={handleResetBuyKey}
                    style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: '2px' }}
                  >
                    <RotateCcw size={11} /> Reset
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailPage;
