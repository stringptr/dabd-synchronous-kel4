import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Zap, RotateCcw } from 'lucide-react';
import { PlaceholderImage } from './PlaceholderImage';
import { useCart } from '../../context/CartContext';

export function ProductCard({ product, onBuyNow, buyKey, onResetBuyKey }) {
  const { addToCart } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  const inStock = product.total_stock > 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock || isAdding) return;
    setIsAdding(true);
    try {
      await addToCart(product.product_id, 1);
      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 1800);
    } catch {
      // Error handled by CartContext
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuy = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    onBuyNow(product.product_id);
  };

  return (
    <div
      className="product-tile"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        padding: 0,
        position: 'relative',
        background: 'transparent',
      }}
    >
      <Link
        to={`/products/${product.product_id}`}
        style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', flex: 1 }}
      >
        <PlaceholderImage name={product.name} categoryId={product.category_id} height="170px" />

        <div style={{ marginTop: 'var(--space-3)', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h4
            style={{
              fontSize: 'var(--font-size-base)',
              fontWeight: 600,
              color: 'var(--color-text-main)',
              marginBottom: 'var(--space-1)',
              lineHeight: 1.3,
            }}
          >
            {product.name}
          </h4>

          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              marginTop: 'auto',
              paddingTop: 'var(--space-2)',
            }}
          >
            <span
              style={{
                fontSize: 'var(--font-size-lg)',
                fontWeight: 700,
                color: 'var(--color-text-main)',
              }}
            >
              ${parseFloat(product.price).toFixed(2)}
            </span>

            {inStock ? (
              <span
                style={{
                  fontSize: 'var(--font-size-xs)',
                  fontWeight: 600,
                  color: 'var(--status-paid-text)',
                  backgroundColor: 'var(--status-paid-bg)',
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-full)',
                }}
              >
                In Stock ({product.total_stock})
              </span>
            ) : (
              <span
                style={{
                  fontSize: 'var(--font-size-xs)',
                  fontWeight: 600,
                  color: 'var(--status-cancelled-text)',
                  backgroundColor: 'var(--status-cancelled-bg)',
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-full)',
                }}
              >
                Out of Stock
              </span>
            )}
          </div>
        </div>
      </Link>

      <div style={{ marginTop: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleAdd}
            disabled={!inStock || isAdding}
            style={{ flex: 1 }}
          >
            <ShoppingCart size={15} />
            {isAdding ? 'Adding...' : addedSuccess ? 'Added! ✓' : '+ Cart'}
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleBuy}
            disabled={!inStock}
            style={{ flex: 1 }}
          >
            <Zap size={15} />
            {buyKey ? 'Retry Buy' : 'Buy Now'}
          </button>
        </div>

        {buyKey && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Key in use</span>
            <button
              type="button"
              className="btn-link"
              onClick={(e) => {
                e.stopPropagation();
                onResetBuyKey(product.product_id);
              }}
              style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: '2px' }}
            >
              <RotateCcw size={11} /> Reset
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductCard;
