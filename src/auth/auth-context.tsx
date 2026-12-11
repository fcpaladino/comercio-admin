import { useMemo, useState, useEffect, useCallback, createContext, useContext } from 'react';

import { api, getToken, setToken } from 'src/api';

// ----------------------------------------------------------------------

export type Role = 'admin' | 'client';
export type AuthUser = { displayName: string; email: string; role: Role } | null;

type AuthValue = {
  user: AuthUser;
  authenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
  isStaff: boolean;
  updateUser: (u: { name: string; email: string }) => void;
};

const USER_KEY = 'cl_admin_user';

const AuthContext = createContext<AuthValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(getToken());
  const [user, setUser] = useState<AuthUser>(() => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const onStorage = () => setTokenState(getToken());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const r = await api<{ token: string; user?: { name?: string; email?: string; role?: Role } }>('/login', {
      method: 'POST',
      body: { email, password },
    });
    setToken(r.token);
    const u = { displayName: r.user?.name || email.split('@')[0], email: r.user?.email || email, role: r.user?.role || 'admin' };
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
    setTokenState(r.token);
  }, []);

  const updateUser = useCallback((r: { name: string; email: string }) => {
    setUser((cur) => {
      const u = { displayName: r.name, email: r.email, role: cur?.role || 'admin' } as NonNullable<AuthUser>;
      localStorage.setItem(USER_KEY, JSON.stringify(u));
      return u;
    });
  }, []);

  const signOut = useCallback(() => {
    setToken(null);
    localStorage.removeItem(USER_KEY);
    setUser(null);
    setTokenState(null);
  }, []);

  const value = useMemo(
    () => ({ user, authenticated: !!token, isStaff: user?.role !== 'client', signIn, signOut, updateUser }),
    [user, token, signIn, signOut, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext deve ser usado dentro de AuthProvider');
  return ctx;
}
