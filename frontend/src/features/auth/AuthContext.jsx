import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import http, {
  clearStoredSession,
  getStoredToken,
  getStoredUser,
  setStoredSession,
} from '../../api/http';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(Boolean(getStoredToken()));

  useEffect(() => {
    let active = true;

    async function syncUser() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await http.get('/auth/me');
        if (active) {
          setUser(res.data.data.user);
          setStoredSession(token, res.data.data.user);
        }
      } catch {
        if (active) {
          clearStoredSession();
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    syncUser();
    return () => {
      active = false;
    };
  }, [token]);

  const login = useCallback(async (credentials) => {
    const res = await http.post('/auth/login', credentials);
    const { token: nextToken, user: nextUser } = res.data.data;
    setStoredSession(nextToken, nextUser);
    setToken(nextToken);
    setUser(nextUser);
    return nextUser;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await http.post('/auth/register', payload);
    const { token: nextToken, user: nextUser } = res.data.data;
    setStoredSession(nextToken, nextUser);
    setToken(nextToken);
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(() => {
    clearStoredSession();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'ADMIN',
      login,
      register,
      logout,
    }),
    [user, token, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
