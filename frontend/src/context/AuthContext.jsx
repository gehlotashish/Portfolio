import { createContext, useContext, useEffect, useState } from 'react';
import { adminApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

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

  const login = async (email, password) => {
    const res = await adminApi.login({ email, password });
    sessionStorage.setItem('ag_admin_token', res.token);
    setAdmin(res.admin);
    return res.admin;
  };

  const logout = () => {
    sessionStorage.removeItem('ag_admin_token');
    setAdmin(null);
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
