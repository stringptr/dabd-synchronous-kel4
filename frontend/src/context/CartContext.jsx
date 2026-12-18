import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, ApiError } from '../api/client';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated, token } = useAuth();
  const [cart, setCart] = useState({ items: [], total_items: 0, estimated_total: 0.0 });
  const [loading, setLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [cartError, setCartError] = useState('');

  const loadCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart({ items: [], total_items: 0, estimated_total: 0.0 });
      return;
    }
    setLoading(true);
    try {
      const data = await api.cart.get();
      setCart(data || { items: [], total_items: 0, estimated_total: 0.0 });
      setCartError('');
    } catch (err) {
      if (err instanceof ApiError && err.status !== 401) {
        setCartError(err.message || 'Failed to load cart');
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadCart();
  }, [loadCart, token]);

  const addToCart = async (productId, quantity = 1) => {
    setIsMutating(true);
    setCartError('');
    try {
      const updatedCart = await api.cart.addItem(productId, quantity);
      setCart(updatedCart);
      return updatedCart;
    } catch (err) {
      setCartError(err.message || 'Failed to add item to cart');
      throw err;
    } finally {
      setIsMutating(false);
    }
  };

  const updateQuantity = async (cartItemId, quantity) => {
    if (quantity <= 0) {
      return removeFromCart(cartItemId);
    }
    setIsMutating(true);
    setCartError('');
    try {
      const updatedCart = await api.cart.updateItem(cartItemId, quantity);
      setCart(updatedCart);
      return updatedCart;
    } catch (err) {
      setCartError(err.message || 'Failed to update item quantity');
      throw err;
    } finally {
      setIsMutating(false);
    }
  };

  const removeFromCart = async (cartItemId) => {
    setIsMutating(true);
    setCartError('');
    try {
      await api.cart.removeItem(cartItemId);
      await loadCart();
    } catch (err) {
      setCartError(err.message || 'Failed to remove item');
      throw err;
    } finally {
      setIsMutating(false);
    }
  };

  const emptyCart = async () => {
    setIsMutating(true);
    setCartError('');
    try {
      await api.cart.clear();
      setCart({ items: [], total_items: 0, estimated_total: 0.0 });
    } catch (err) {
      setCartError(err.message || 'Failed to empty cart');
      throw err;
    } finally {
      setIsMutating(false);
    }
  };

  const items = cart?.items || [];
  const itemCount = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const cartTotal = items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);

  const value = {
    cart,
    items,
    itemCount,
    cartTotal,
    loading,
    isMutating,
    cartError,
    setCartError,
    error: cartError,
    loadCart,
    refreshCart: loadCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    removeItem: removeFromCart,
    emptyCart,
    clearCart: emptyCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
