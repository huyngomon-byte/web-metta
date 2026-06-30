import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { login, logout, subscribeAuthProfile } from '@/services/authService';
import type { AdminUser } from '@/types/user';

interface AuthContextValue {
  user: AdminUser | null;
  loading: boolean;
  error: string;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => subscribeAuthProfile((nextUser) => {
    setUser(nextUser);
    setError('');
    setLoading(false);
  }, (authError) => {
    setError(authError instanceof Error ? authError.message : 'Không tải được phiên đăng nhập.');
    setLoading(false);
  }), []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    error,
    signIn: async (email, password) => {
      setError('');
      setUser(await login(email, password));
    },
    signOut: async () => {
      await logout();
      setUser(null);
      setError('');
    }
  }), [error, loading, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
