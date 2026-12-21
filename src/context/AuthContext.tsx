import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { authService } from '../services/authService';
import { customerService } from '../services/customerService';
import type { CustomerProfile } from '../types';

interface AuthContextValue {
  user: CustomerProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<CustomerProfile>;
  register: (input: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<{ profile: CustomerProfile; requiresVerification: boolean }>;
  logout: () => Promise<void>;
  updateProfile: (profile: CustomerProfile) => Promise<CustomerProfile>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authService
      .getCurrentSession()
      .then((profile) => {
        if (active) setUser(profile);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const profile = await authService.login(email, password);
    setUser(profile);
    return profile;
  }, []);

  const register = useCallback(
    async (input: { fullName: string; email: string; password: string; phone?: string }) => {
      const result = await authService.register(input);
      if (!result.requiresVerification) {
        setUser(result.profile);
      }
      return result;
    },
    [],
  );

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (profile: CustomerProfile) => {
    const updated = await customerService.updateProfile(profile);
    setUser(updated);
    return updated;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
