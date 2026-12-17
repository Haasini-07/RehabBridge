import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AppUser } from '../types';
import { getCurrentUser, login as loginRequest, logout as logoutRequest } from './db';

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  login: (email: string) => Promise<AppUser | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentUser().then((u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  async function login(email: string) {
    const u = await loginRequest(email);
    setUser(u);
    return u;
  }

  function logout() {
    logoutRequest();
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
