import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { localAuthAdapter } from './localAuthAdapter';
import type { AuthAdapter, AuthUser, LoginCredentials } from './types';

interface AuthContextValue {
  user: AuthUser | null;
  authenticated: boolean;
  loading: boolean;
  devFallbackActive: boolean;
  authConfigured: boolean;
  signIn: (credentials: LoginCredentials) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  adapter?: AuthAdapter;
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({
  adapter = localAuthAdapter,
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [devFallbackActive, setDevFallbackActive] = useState(false);
  const [authConfigured, setAuthConfigured] = useState(true);

  useEffect(() => {
    let active = true;
    adapter
      .getSession()
      .then((session) => {
        if (!active) return;
        setUser(session.authenticated ? session.user : null);
        setDevFallbackActive(Boolean(session.devFallbackActive));
        setAuthConfigured(session.authConfigured ?? true);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [adapter]);

  const signIn = useCallback(
    async (credentials: LoginCredentials) => {
      const signedInUser = await adapter.signIn(credentials);
      setUser(signedInUser);
    },
    [adapter],
  );

  const signOut = useCallback(async () => {
    await adapter.signOut();
    setUser(null);
  }, [adapter]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authenticated: Boolean(user),
      loading,
      devFallbackActive,
      authConfigured,
      signIn,
      signOut,
    }),
    [user, loading, devFallbackActive, authConfigured, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>.');
  }
  return ctx;
}
