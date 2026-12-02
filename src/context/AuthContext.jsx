import React, { createContext, useContext, useState, useEffect } from 'react';
import safeStorage from '../utils/storage';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const token = await safeStorage.getItem('access_token');
      const stored = await safeStorage.getItem('user');
      if (token && stored) {
        setUser(JSON.parse(stored));
        // Verify token is still valid
        try {
          const res = await api.get('/api/auth/me');
          setUser(res.data);
          await safeStorage.setItem('user', JSON.stringify(res.data));
        } catch {
          await clearAuth();
        }
      }
    } catch (e) {
      console.warn('Auth load fallback:', e);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password, rememberMe = false) => {
    const res = await api.post('/api/auth/login', { email, password, remember_me: rememberMe });
    const { access_token, refresh_token, user: userData } = res.data;
    await safeStorage.setItem('access_token', access_token);
    await safeStorage.setItem('refresh_token', refresh_token);
    await safeStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = async () => {
    await clearAuth();
  };

  const clearAuth = async () => {
    await safeStorage.removeItem('access_token');
    await safeStorage.removeItem('refresh_token');
    await safeStorage.removeItem('user');
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    safeStorage.setItem('user', JSON.stringify(updatedUser));
  };


  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
