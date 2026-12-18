import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from '../services/api';
import {
  getCurrentUser as fetchCurrentUser,
  loginUser,
  registerUser,
} from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    clearStoredToken();
    setToken(null);
    setUser(null);
  }, []);

  const getCurrentUser = useCallback(async () => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      setUser(null);
      setToken(null);
      setLoading(false);
      return null;
    }

    try {
      const data = await fetchCurrentUser();
      setUser(data.user);
      setToken(activeToken);
      return data.user;
    } catch (error) {
      if (error.response?.status === 401) {
        // The API response interceptor in api.js is the single source of
        // truth for HTTP 401 cleanup. It already cleared the token and
        // called the unauthorizedHandler (which resets AuthContext state).
        // Return null to signal unauthenticated; do not re-clear here.
        return null;
      }
      // For all other errors (network, timeout, 403, 500, 503) preserve the
      // stored JWT and existing user state so the session is not lost during
      // transient backend failures.
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setToken(null);
      setUser(null);
    });

    getCurrentUser();

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [getCurrentUser]);

  const register = useCallback(async (formData) => {
    const data = await registerUser(formData);
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      register,
      login,
      logout,
      getCurrentUser,
    }),
    [user, token, loading, register, login, logout, getCurrentUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
