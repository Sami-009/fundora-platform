import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, setStoredToken } from '../services/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [startups, setStartups] = useState([]);
  const [activeStartupId, setActiveStartupId] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    const token = localStorage.getItem('fundora_token');
    if (!token) {
      setUser(null);
      setStartups([]);
      setActiveStartupId(null);
      setLoading(false);
      return;
    }

    try {
      const data = await api.get('/auth/me');
      setUser(data.user);
      setStartups(data.startups || []);
      setActiveStartupId((prev) => {
        if (prev && (data.startups || []).some((s) => s.id === prev)) return prev;
        return data.startups?.[0]?.id || null;
      });
    } catch {
      setStoredToken(null);
      setUser(null);
      setStartups([]);
      setActiveStartupId(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();

    const handleUnauthorized = () => {
      setUser(null);
      setStartups([]);
      setActiveStartupId(null);
    };

    window.addEventListener('fundora:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('fundora:unauthorized', handleUnauthorized);
  }, [refreshSession]);

  const login = async (email, password) => {
    const data = await api.post('/auth/login', { email, password });
    setStoredToken(data.token);
    setUser(data.user);
    await refreshSession();
    return data.user;
  };

  const register = async (name, email, password, role = 'founder') => {
    const data = await api.post('/auth/register', { name, email, password, role });
    setStoredToken(data.token);
    setUser(data.user);
    await refreshSession();
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout', {});
    } catch {
      // Ignore network errors on logout
    } finally {
      setStoredToken(null);
      setUser(null);
      setStartups([]);
      setActiveStartupId(null);
    }
  };

  const activeStartup = startups.find((s) => s.id === activeStartupId) || startups[0] || null;

  return (
    <AuthContext.Provider
      value={{
        user,
        startups,
        activeStartup,
        activeStartupId: activeStartup?.id || null,
        setActiveStartupId,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
