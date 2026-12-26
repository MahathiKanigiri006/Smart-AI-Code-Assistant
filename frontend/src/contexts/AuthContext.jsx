import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  getCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
  updateProfile as updateProfileRequest
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((profile) => {
        if (active) setUser(profile);
      })
      .catch((requestError) => {
        if (active && requestError.status !== 401) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    error,
    clearError: () => setError(''),
    login: async (credentials) => {
      setError('');
      const profile = await loginAccount(credentials);
      setUser(profile);
      return profile;
    },
    register: async (details) => {
      setError('');
      const profile = await registerAccount(details);
      setUser(profile);
      return profile;
    },
    logout: async () => {
      setError('');
      await logoutAccount();
      setUser(null);
    },
    refreshUser: async () => {
      const profile = await getCurrentUser();
      setUser(profile);
      return profile;
    },
    updateProfile: async (profile) => {
      const updated = await updateProfileRequest(profile);
      setUser(updated);
      return updated;
    }
  }), [user, loading, error]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
