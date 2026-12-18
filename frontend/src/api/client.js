/**
 * Centralized API Client for E-Commerce Storefront
 */

const BASE_URL = '/api';

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    ...options.headers,
  };

  if (token && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  let data = null;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    let errorMessage = 'An unexpected error occurred';
    if (data && typeof data === 'object') {
      if (typeof data.detail === 'string') {
        errorMessage = data.detail;
      } else if (Array.isArray(data.detail)) {
        errorMessage = data.detail.map((err) => err.msg || JSON.stringify(err)).join(', ');
      } else if (typeof data.detail === 'object' && data.detail !== null) {
        errorMessage = data.detail.failure_reason || data.detail.message || JSON.stringify(data.detail);
      } else if (data.error) {
        errorMessage = data.error;
      }
    } else if (typeof data === 'string' && data.trim()) {
      errorMessage = data;
    }
    throw new ApiError(errorMessage, response.status, data);
  }

  return data;
}

export const api = {
  // Authentication
  auth: {
    login: (credentials) =>
      request('/auth/login', {
        method: 'POST',
        body: credentials,
      }),
    register: (userData) =>
      request('/auth/register', {
        method: 'POST',
        body: userData,
      }),
    getMe: () => request('/auth/me'),
  },

  // Products
  products: {
    list: (params = {}) => {
      const query = new URLSearchParams();
      if (params.skip !== undefined) query.set('skip', params.skip);
      if (params.limit !== undefined) query.set('limit', params.limit);
      const queryString = query.toString();
      return request(`/products${queryString ? `?${queryString}` : ''}`);
    },
    // Bounded fetch for complete catalog search & filtering (fetches in chunks of 100 up to limit 500)
    listAll: async (maxItems = 500) => {
      let all = [];
      let skip = 0;
      const limit = 100;
      while (skip < maxItems) {
        const chunk = await request(`/products?skip=${skip}&limit=${limit}`);
        if (!chunk || chunk.length === 0) break;
        all = all.concat(chunk);
        if (chunk.length < limit) break;
        skip += limit;
      }
      return all;
    },
    get: (id) => request(`/products/${id}`),
    create: (productData) =>
      request('/products', {
        method: 'POST',
        body: productData,
      }),
  },

  // Cart
  cart: {
    get: () => request('/cart'),
    addItem: (productId, quantity = 1) =>
      request('/cart/items', {
        method: 'POST',
        body: { product_id: productId, quantity },
      }),
    updateItem: (cartItemId, quantity) =>
      request(`/cart/items/${cartItemId}`, {
        method: 'PATCH',
        body: { quantity },
      }),
    removeItem: (cartItemId) =>
      request(`/cart/items/${cartItemId}`, {
        method: 'DELETE',
      }),
    clear: () =>
      request('/cart', {
        method: 'DELETE',
      }),
  },

  // Checkout
  checkout: {
    create: (idempotencyKey) =>
      request('/checkout', {
        method: 'POST',
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
        body: {},
      }),
  },

  // Orders & Direct Buy
  orders: {
    directBuy: (productId, quantity = 1, idempotencyKey) =>
      request('/orders', {
        method: 'POST',
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
        body: {
          items: [{ product_id: productId, quantity }],
        },
      }),
    list: () => request('/orders'),
    get: async (id) => {
      const numericId = parseInt(id, 10);
      if (isNaN(numericId)) {
        throw new ApiError('Invalid order ID', 404, { detail: 'Order not found' });
      }
      // 1. Resolve from authenticated user orders list (backend enforces authorization)
      const orders = await request('/orders');
      const order = Array.isArray(orders) ? orders.find((o) => o.order_id === numericId) : null;
      if (order) {
        return order;
      }
      // 2. If not found in user's list, query payment-status to determine if order belongs to another user (403) or is truly not found (404)
      try {
        await request(`/orders/${numericId}/payment-status`);
      } catch (err) {
        if (err.status === 403) {
          throw new ApiError('Access denied: You do not own this order', 403, { detail: 'Forbidden: Not order owner' });
        }
        throw new ApiError(`Order #${numericId} not found`, 404, { detail: `Order ${numericId} not found` });
      }
      throw new ApiError(`Order #${numericId} not found`, 404, { detail: `Order ${numericId} not found` });
    },
    getPaymentStatus: (id) => request(`/orders/${id}/payment-status`),
    pay: (id, { method, simulatedOutcome }, idempotencyKey) =>
      request(`/orders/${id}/pay`, {
        method: 'POST',
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
        body: {
          method,
          simulated_outcome: simulatedOutcome,
        },
      }),
    cancel: (id, reason = 'User cancelled from web UI', idempotencyKey) =>
      request(`/orders/${id}/cancel`, {
        method: 'POST',
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
        body: { reason },
      }),
  },
};
