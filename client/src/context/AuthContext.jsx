import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('lifelink_token'));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('lifelink_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  // Sync state to localStorage
  const saveAuthData = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    if (newToken) {
      localStorage.setItem('lifelink_token', newToken);
    } else {
      localStorage.removeItem('lifelink_token');
    }
    if (newUser) {
      localStorage.setItem('lifelink_user', JSON.stringify(newUser));
    } else {
      localStorage.removeItem('lifelink_user');
    }
  };

  // Fetch current user details on boot
  const refreshUser = useCallback(async () => {
    const currentToken = localStorage.getItem('lifelink_token');
    if (!currentToken) {
      setLoading(false);
      return;
    }

    try {
      const response = await api.get('/auth/me');
      if (response.data.success && response.data.user) {
        setUser(response.data.user);
        localStorage.setItem('lifelink_user', JSON.stringify(response.data.user));
      }
    } catch (error) {
      console.warn('Failed to refresh user profile:', error.message);
      // If 401, cleanup
      if (error.response?.status === 401) {
        saveAuthData(null, null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();

    // Listen for auth expiration event dispatched by axios interceptor
    const handleAuthExpired = () => {
      saveAuthData(null, null);
      toast.info('Your session has expired. Please log in again.');
    };

    window.addEventListener('lifelink_auth_expired', handleAuthExpired);
    return () => {
      window.removeEventListener('lifelink_auth_expired', handleAuthExpired);
    };
  }, [refreshUser]);

  // Login handler
  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        saveAuthData(res.data.token, res.data.user);
        toast.success(`Welcome back, ${res.data.user.name}!`);
        return { success: true, user: res.data.user };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  // Register handler
  const register = async (formData) => {
    try {
      const res = await api.post('/auth/register', formData);
      if (res.data.success) {
        saveAuthData(res.data.token, res.data.user);
        toast.success('Registration successful! Welcome to LifeLink.');
        return { success: true, user: res.data.user };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please check the form.';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  // Logout handler
  const logout = () => {
    saveAuthData(null, null);
    toast.info('You have logged out.');
  };

  // Update User in state
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('lifelink_user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token && !!user,
    isDonor: user?.role === 'donor',
    isRequester: user?.role === 'requester',
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    updateUser,
    refreshUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
