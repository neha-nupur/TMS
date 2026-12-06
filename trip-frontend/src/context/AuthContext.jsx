import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('voyager_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('voyager_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('voyager_token')));

  const saveSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('voyager_token', nextToken);
    localStorage.setItem('voyager_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('voyager_token');
    localStorage.removeItem('voyager_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!localStorage.getItem('voyager_token')) {
      setLoading(false);
      return null;
    }
    try {
      const profile = await authApi.me();
      localStorage.setItem('voyager_user', JSON.stringify(profile));
      setUser(profile);
      return profile;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    saveSession(res.token, res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    saveSession(res.token, res.user);
    return res.user;
  };

  const updateUserLocal = (updatedProfile) => {
    localStorage.setItem('voyager_user', JSON.stringify(updatedProfile));
    setUser(updatedProfile);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role?.toUpperCase() === 'ADMIN',
        login,
        register,
        logout,
        refreshProfile,
        updateUserLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
