'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('auth');
      if (stored) {
        const { token: t, user: u } = JSON.parse(stored);
        setToken(t); setUser(u);
        api.defaults.headers.common['Authorization'] = `Bearer ${t}`;
      }
    } catch { localStorage.removeItem('auth'); }
    finally { setLoading(false); }
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password });
    const { token: t, user: u } = data;
    localStorage.setItem('auth', JSON.stringify({ token: t, user: u }));
    api.defaults.headers.common['Authorization'] = `Bearer ${t}`;
    setToken(t); setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('auth');
    delete api.defaults.headers.common['Authorization'];
    setToken(null); setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{
      user, token, loading, login, logout,
      isAdmin: user?.role === 'Admin',
      isAuthenticated: !!token && !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
