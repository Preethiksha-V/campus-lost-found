import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('vit_auth_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('vit_auth_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('vit_auth_token');
      if (savedToken) {
        try {
          const res = await authService.getMe();
          if (res.success && res.user) {
            setUser(res.user);
            localStorage.setItem('vit_auth_user', JSON.stringify(res.user));
          }
        } catch (err) {
          console.error('[Auth Init Error]: Token expired or invalid');
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();

    const handleAutoLogout = () => logout();
    window.addEventListener('vit_auth_logout', handleAutoLogout);
    return () => window.removeEventListener('vit_auth_logout', handleAutoLogout);
  }, []);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    if (res.success && res.token && res.user) {
      localStorage.setItem('vit_auth_token', res.token);
      localStorage.setItem('vit_auth_user', JSON.stringify(res.user));
      setToken(res.token);
      setUser(res.user);
      return res.user;
    }
    throw new Error(res.message || 'Login failed');
  };

  const loginWithSession = (sessionData) => {
    if (sessionData.token && sessionData.user) {
      localStorage.setItem('vit_auth_token', sessionData.token);
      localStorage.setItem('vit_auth_user', JSON.stringify(sessionData.user));
      setToken(sessionData.token);
      setUser(sessionData.user);
    }
  };

  const logout = () => {
    localStorage.removeItem('vit_auth_token');
    localStorage.removeItem('vit_auth_user');
    setToken(null);
    setUser(null);
  };

  const isStudent = user?.role === 'STUDENT';
  const isFaculty = user?.role === 'FACULTY';
  const isSecurityStaff = user?.role === 'SECURITY_STAFF';
  const isAdmin = user?.role === 'ADMIN';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        isStudent,
        isFaculty,
        isSecurityStaff,
        isAdmin,
        login,
        loginWithSession,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
