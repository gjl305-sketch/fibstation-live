import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AuthUser, ProviderInfo } from '../types';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  providers: ProviderInfo[];
  /** Full-page redirect into the provider's OAuth consent flow. */
  signIn: (providerId?: string) => void;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [providers, setProviders] = useState<ProviderInfo[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const [meRes, providersRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/auth/providers'),
      ]);
      if (meRes.ok) {
        const data = (await meRes.json()) as { user: AuthUser | null };
        setUser(data.user);
      } else {
        setUser(null);
      }
      if (providersRes.ok) {
        const data = (await providersRes.json()) as { providers: ProviderInfo[] };
        setProviders(data.providers);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const signIn = useCallback((providerId?: string) => {
    const id = providerId || 'google';
    const next = encodeURIComponent(window.location.pathname || '/');
    window.location.assign(`/auth/${id}/login?next=${next}`);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, providers, signIn, signOut, refresh }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
