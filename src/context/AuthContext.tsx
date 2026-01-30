import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, AuthTokens, storage, refreshToken as refreshAuthToken, logout as authLogout } from '../lib/auth';

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  login: (tokens: AuthTokens) => void;
  logout: () => Promise<void>;
  refreshUserToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshTokenState, setRefreshTokenState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    /** Load user from storage on mount */
    const storedAccessToken = storage.getAccessToken();
    const storedRefreshToken = storage.getRefreshToken();
    const storedUser = storage.getUser();

    if (storedAccessToken && storedUser) {
      setAccessToken(storedAccessToken);
      setRefreshTokenState(storedRefreshToken);
      setUser(storedUser);
    }

    setLoading(false);
  }, []);

  const login = (tokens: AuthTokens) => {
    setAccessToken(tokens.accessToken);
    setRefreshTokenState(tokens.refreshToken);
    setUser(tokens.user);
    storage.setTokens(tokens);
  };

  const logout = async () => {
    try {
      if (accessToken) {
        await authLogout(accessToken);
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setAccessToken(null);
      setRefreshTokenState(null);
      setUser(null);
      storage.clearTokens();
      navigate('/');
    }
  };

  const refreshUserToken = async () => {
    try {
      if (refreshTokenState) {
        const tokens = await refreshAuthToken(refreshTokenState);
        login(tokens);
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      await logout();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        refreshToken: refreshTokenState,
        loading,
        login,
        logout,
        refreshUserToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
