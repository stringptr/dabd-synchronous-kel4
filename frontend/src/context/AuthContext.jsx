import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, ApiError } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setAuthError('');
  };

  const refreshUser = async () => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const userData = await api.auth.getMe();
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      setAuthError('');
      return userData;
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
      } else {
        setAuthError(err.message || 'Failed to fetch user session.');
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      refreshUser();
    } else {
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const login = async (credentials) => {
    setAuthError('');
    const data = await api.auth.login(credentials);
    const newToken = data.access_token;
    localStorage.setItem('token', newToken);
    setToken(newToken);
    try {
      const userData = await api.auth.getMe();
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    } catch {
      // Ignored
    }
    return data;
  };

  const register = async (userData) => {
    setAuthError('');
    return await api.auth.register(userData);
  };

  const value = {
    token,
    user,
    loading,
    authError,
    setAuthError,
    isAuthenticated: Boolean(token && user),
    isAdmin: Boolean(user?.is_admin),
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
