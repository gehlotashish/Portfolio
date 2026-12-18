import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { adminApi } from '../services/api';

const AuthContext = createContext(null);
const IDLE_TIMEOUT_MS = 15 * 60 * 1000;

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    sessionStorage.removeItem('ag_admin_token');
    setAdmin(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => setAdmin(null);
    window.addEventListener('ag:unauthorized', handleUnauthorized);

    const token = sessionStorage.getItem('ag_admin_token');
    if (!token) {
      setLoading(false);
      return () => window.removeEventListener('ag:unauthorized', handleUnauthorized);
    }

    adminApi
      .getMe()
      .then((adminData) => setAdmin(adminData))
      .catch(() => {
        sessionStorage.removeItem('ag_admin_token');
        setAdmin(null);
      })
      .finally(() => setLoading(false));

    return () => window.removeEventListener('ag:unauthorized', handleUnauthorized);
  }, []);

  useEffect(() => {
    if (!admin) return;
    let idleTimer = setTimeout(logout, IDLE_TIMEOUT_MS);
    const resetTimer = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(logout, IDLE_TIMEOUT_MS);
    };
    const events = ['mousedown', 'keydown', 'touchstart', 'scroll'];
    events.forEach((evt) => window.addEventListener(evt, resetTimer, { passive: true }));
    return () => {
      clearTimeout(idleTimer);
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [admin, logout]);

  const login = async (email, password) => {
    const res = await adminApi.login({ email, password });
    sessionStorage.setItem('ag_admin_token', res.token);
    setAdmin(res.admin);
    return res.admin;
  };

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, isAuthenticated: Boolean(admin) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
