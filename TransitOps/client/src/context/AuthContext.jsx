import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import * as authApi from '../services/authService';
import { tokenStorage } from '../utils/tokenStorage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => tokenStorage.getUser());
  const [loading, setLoading] = useState(true);

  const isAuthenticated = Boolean(user && tokenStorage.getAccessToken());

  const applySession = useCallback((session) => {
    tokenStorage.setSession({
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      user: session.user,
    });
    setUser(session.user);
  }, []);

  const bootstrap = useCallback(async () => {
    const accessToken = tokenStorage.getAccessToken();
    const refreshToken = tokenStorage.getRefreshToken();

    if (!accessToken && !refreshToken) {
      setLoading(false);
      return;
    }

    try {
      const me = await authApi.getMe();
      setUser(me);
      tokenStorage.setSession({ user: me });
    } catch {
      if (refreshToken) {
        try {
          const session = await authApi.refresh(refreshToken);
          applySession(session);
        } catch {
          tokenStorage.clearSession();
          setUser(null);
        }
      } else {
        tokenStorage.clearSession();
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, [applySession]);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const login = useCallback(
    async (credentials) => {
      const session = await authApi.login(credentials);
      applySession(session);
      toast.success(`Welcome back, ${session.user.name}`);
      return session.user;
    },
    [applySession]
  );

  const logout = useCallback(async () => {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch {
      // ignore network errors on logout
    } finally {
      tokenStorage.clearSession();
      setUser(null);
      toast.info('Signed out');
    }
  }, []);

  const hasRole = useCallback(
    (...roles) => {
      if (!user) return false;
      if (user.role === 'ADMIN') return true;
      return roles.includes(user.role);
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated,
      login,
      logout,
      hasRole,
      setUser,
    }),
    [user, loading, isAuthenticated, login, logout, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};

export default AuthContext;
