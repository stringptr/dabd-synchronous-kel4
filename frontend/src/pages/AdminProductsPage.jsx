import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';
import LoadingSpinner from '../components/common/LoadingSpinner';
import AlertMessage from '../components/common/AlertMessage';
import { PlusCircle, PackagePlus, RefreshCw, Search, ShieldAlert } from 'lucide-react';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Search Filter
  const [searchTerm, setSearchTerm] = useState('');

  const loadProducts = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    setError('');

    try {
      // Use listAll to get full catalog
      const data = await api.products.listAll(500);
      setProducts(data);
    } catch (err) {
      setError(err.message || 'Failed to load products');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Please enter a valid non-negative price');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        price: parsedPrice,
      };
      if (description.trim()) payload.description = description.trim();
      if (categoryId) payload.category_id = parseInt(categoryId, 10);
      if (supplierId) payload.supplier_id = parseInt(supplierId, 10);

      const created = await api.products.create(payload);

      setSuccess(`Product "${created.name}" created successfully (ID #${created.product_id})!`);
      setName('');
      setPrice('');
      setDescription('');
      setCategoryId('');
      setSupplierId('');

      // Refresh product list
      await loadProducts(true);
    } catch (err) {
      setError(err.message || 'Failed to create product');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      (p.name && p.name.toLowerCase().includes(term)) ||
      (p.product_id && p.product_id.toString().includes(term))
    );
  });

  return (
    <div className="container" style={{ padding: '32px 20px' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
        marginBottom: '28px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 700, margin: 0 }}>Product Management</h1>
            <span style={{
              background: 'rgba(239, 68, 68, 0.1)',
              color: 'var(--color-danger)',
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase'
            }}>
              Admin Only
            </span>
          </div>
          <p style={{ color: 'var(--color-text-muted)', margin: '4px 0 0 0', fontSize: '0.95rem' }}>
            Create new catalog items and monitor real-time stock levels across all replicas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadProducts(true)}
          disabled={refreshing || loading}
          className="btn btn-secondary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem' }}
        >
          <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
          Refresh List
        </button>
      </div>

      {error && <AlertMessage type="error" message={error} style={{ marginBottom: '20px' }} />}
      {success && <AlertMessage type="success" message={success} style={{ marginBottom: '20px' }} />}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(320px, 1fr) minmax(0, 2fr)',
        gap: '32px',
        alignItems: 'start'
      }}>
        {/* Create Product Form (Flat container) */}
        <div style={{
          background: 'var(--color-surface-alt)',
          borderRadius: 'var(--radius-md)',
          padding: '24px',
          border: '1px solid var(--color-border)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <PackagePlus size={22} color="var(--color-primary)" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Add New Product</h2>
          </div>

          <form onSubmit={handleCreateProduct}>
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', marginBottom: '6px' }}>
                Product Name *
              </label>
              <input
                type="text"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ergonomic Office Chair"
                required
                style={{ width: '100%' }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', marginBottom: '6px' }}>
                Price ($) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                required
                style={{ width: '100%' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
              <div className="form-group">
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', marginBottom: '6px' }}>
                  Category ID
                </label>
                <input
                  type="number"
                  className="input"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  placeholder="Optional"
                  style={{ width: '100%' }}
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', marginBottom: '6px' }}>
                  Supplier ID
                </label>
                <input
                  type="number"
                  className="input"
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  placeholder="Optional"
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', marginBottom: '6px' }}>
                Description
              </label>
              <textarea
                className="input"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief item description..."
                style={{ width: '100%', resize: 'vertical' }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '12px',
                fontSize: '0.95rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                color: '#ffffff'
              }}
            >
              {submitting ? (
                <>
                  <LoadingSpinner size={18} />
                  Creating...
                </>
              ) : (
                <>
                  <PlusCircle size={18} />
                  Create Product
                </>
              )}
            </button>
          </form>
        </div>

        {/* Catalog Table */}
        <div style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          padding: '24px'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>
              Existing Products ({filteredProducts.length})
            </h2>

            <div style={{ position: 'relative', width: '220px' }}>
              <input
                type="text"
                placeholder="Filter by name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 32px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  fontSize: '0.85rem'
                }}
              />
              <Search
                size={14}
                style={{
                  position: 'absolute',
                  left: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-text-muted)'
                }}
              />
            </div>
          </div>

          {loading && products.length === 0 ? (
            <LoadingSpinner text="Loading product inventory..." />
          ) : filteredProducts.length === 0 ? (
            <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '32px 0' }}>
              No products found matching "{searchTerm}".
            </p>
          ) : (
            <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
              <table className="table" style={{ fontSize: '0.875rem' }}>
                <thead style={{ position: 'sticky', top: 0, background: 'var(--color-surface)', zIndex: 1 }}>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Category</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p.product_id}>
                      <td>#{p.product_id}</td>
                      <td style={{ fontWeight: 600 }}>{p.name}</td>
                      <td>${parseFloat(p.price || 0).toFixed(2)}</td>
                      <td>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          background: (p.total_stock || 0) > 0 ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                          color: (p.total_stock || 0) > 0 ? 'var(--color-success)' : 'var(--color-danger)'
                        }}>
                          {p.total_stock !== undefined ? p.total_stock : 'N/A'} in stock
                        </span>
                      </td>
                      <td style={{ color: 'var(--color-text-muted)' }}>
                        {p.category_id ? `Cat #${p.category_id}` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
