import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, RefreshCw, ShoppingBag } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ProductCard } from '../components/common/ProductCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { AlertMessage } from '../components/common/AlertMessage';

const ITEMS_PER_PAGE = 12;

export function ProductsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Filters & Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Scoped Buy Now Idempotency Keys
  const [buyKeys, setBuyKeys] = useState(() => {
    try {
      const saved = localStorage.getItem(`buy_keys_${user?.user_id || 'anon'}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const saveBuyKeys = (newKeys) => {
    setBuyKeys(newKeys);
    try {
      localStorage.setItem(`buy_keys_${user?.user_id || 'anon'}`, JSON.stringify(newKeys));
    } catch {
      // Ignore storage errors
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    setError('');
    try {
      // Bounded fetch across all available catalog products (250 items)
      const data = await api.products.listAll();
      setProducts(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleBuyNow = async (productId) => {
    if (!window.confirm('Place an immediate order for this item? You will proceed to payment.')) {
      return;
    }

    const existingKey = buyKeys[productId];
    const key =
      existingKey ||
      (window.crypto?.randomUUID
        ? window.crypto.randomUUID()
        : `buy-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`);

    const updatedKeys = { ...buyKeys, [productId]: key };
    saveBuyKeys(updatedKeys);

    try {
      setError('');
      const order = await api.orders.directBuy(productId, 1, key);
      // Clear key on success
      const cleaned = { ...buyKeys };
      delete cleaned[productId];
      saveBuyKeys(cleaned);

      setSuccessMsg(`Order #${order.order_id} created! Redirecting to payment...`);
      setTimeout(() => {
        navigate(`/orders/${order.order_id}/payment`);
      }, 800);
    } catch (err) {
      setError(`Buy Now failed: ${err.message}. You can retry with the same key.`);
    }
  };

  const handleResetBuyKey = (productId) => {
    if (
      window.confirm(
        'Warning: Resetting your order key may abandon an in-flight order. If your order was processed, resetting may result in a duplicate order on your next attempt. Are you sure you want to reset?'
      )
    ) {
      const cleaned = { ...buyKeys };
      delete cleaned[productId];
      saveBuyKeys(cleaned);
    }
  };

  // Filtered & Sorted Product List
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    if (inStockOnly) {
      result = result.filter((p) => p.total_stock > 0);
    }

    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'stock-desc':
        result.sort((a, b) => b.total_stock - a.total_stock);
        break;
      default:
        break;
    }

    return result;
  }, [products, searchQuery, inStockOnly, sortBy]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="container">
      {/* Header Banner */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-6)',
        }}
      >
        <div>
          <h2>Store Catalog</h2>
          <p style={{ margin: 0, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>
            Showing {filteredProducts.length} of {products.length} products available in catalog
          </p>
        </div>

        <button
          type="button"
          onClick={loadProducts}
          disabled={loading}
          className="btn btn-secondary btn-sm"
        >
          <RefreshCw size={15} /> Refresh Catalog
        </button>
      </div>

      {error && <AlertMessage type="error" message={error} onClose={() => setError('')} />}
      {successMsg && <AlertMessage type="success" message={successMsg} />}

      {/* Search & Filter Controls */}
      <div
        style={{
          padding: 'var(--space-2) 0 var(--space-5) 0',
          marginBottom: 'var(--space-6)',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'var(--space-4)',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Search Input */}
        <div style={{ position: 'relative', flex: '1 1 280px', minWidth: '220px' }}>
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-muted)',
            }}
          />
          <input
            type="text"
            className="form-input"
            placeholder="Search products by name or description..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            style={{ paddingLeft: '38px' }}
          />
        </div>

        {/* Sort & Stock Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--font-size-sm)', cursor: 'pointer', userSelect: 'none' }}>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => {
                setInStockOnly(e.target.checked);
                setCurrentPage(1);
              }}
            />
            <span>In Stock Only</span>
          </label>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <SlidersHorizontal size={16} color="var(--color-text-muted)" />
            <select
              className="form-select"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              style={{ padding: '0.45rem 0.75rem', width: 'auto' }}
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
              <option value="stock-desc">Stock: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content Area */}
      {loading ? (
        <LoadingSpinner message="Loading catalog products..." />
      ) : filteredProducts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 'var(--space-12) var(--space-4)', background: 'transparent' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'var(--color-surface-alt)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 'var(--space-3)',
              color: 'var(--color-text-muted)',
            }}
          >
            <ShoppingBag size={28} />
          </div>
          <h3>No products match your search</h3>
          <p style={{ maxWidth: '400px', margin: '0 auto var(--space-4) auto' }}>
            Try adjusting your search terms, clearing filters, or refreshing the catalog.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearchQuery('');
              setInStockOnly(false);
              setSortBy('featured');
              setCurrentPage(1);
            }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 grid-sm-2 grid-md-3 grid-lg-4">
            {paginatedProducts.map((product) => (
              <ProductCard
                key={product.product_id}
                product={product}
                onBuyNow={handleBuyNow}
                buyKey={buyKeys[product.product_id]}
                onResetBuyKey={handleResetBuyKey}
              />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 'var(--space-2)',
                marginTop: 'var(--space-8)',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                &larr; Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2)
                .map((p, idx, arr) => (
                  <React.Fragment key={p}>
                    {idx > 0 && arr[idx - 1] !== p - 1 && (
                      <span style={{ padding: '0 4px', color: 'var(--color-text-muted)' }}>...</span>
                    )}
                    <button
                      type="button"
                      className={`btn btn-sm ${currentPage === p ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => handlePageChange(p)}
                      style={{ minWidth: '36px' }}
                    >
                      {p}
                    </button>
                  </React.Fragment>
                ))}

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next &rarr;
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ProductsPage;
