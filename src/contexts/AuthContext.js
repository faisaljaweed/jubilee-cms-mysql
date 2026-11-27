import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api, { clearCsrfToken, setCsrfToken } from 'services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/users/session')
      .then(({ data }) => {
        if (!active) return;
        setCsrfToken(data?.data?.csrfToken);
        setUser(data?.data?.user || null);
      })
      .catch(() => {
        if (!active) return;
        clearCsrfToken();
        setUser(null);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      async login(username, password) {
        const { data } = await api.post('/users/login', { username, password });
        setCsrfToken(data?.data?.csrfToken);
        setUser(data?.data?.user || null);
      },
      async logout() {
        try {
          await api.post('/users/logout');
        } finally {
          clearCsrfToken();
          setUser(null);
        }
      },
    }),
    [loading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
