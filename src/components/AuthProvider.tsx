'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  clearSession,
  getRoleLabel,
  hashPassword,
  isValidPhone,
  readAccounts,
  readSession,
  sanitizePhone,
  toAuthUser,
  writeAccounts,
  writeSession,
  type AuthUser,
  type UserAccount,
  type UserRole,
} from '@/lib/auth';

export interface AuthResult {
  ok: boolean;
  user?: AuthUser;
  error?: string;
}

export interface LoginInput {
  phone: string;
  password: string;
  role: UserRole;
}

export interface SignupInput {
  name: string;
  phone: string;
  district: string;
  role: UserRole;
  password: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isReady: boolean;
  login: (input: LoginInput) => Promise<AuthResult>;
  signup: (input: SignupInput) => Promise<AuthResult>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const session = readSession();
      setUser(session);
      setIsReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const login = useCallback(async (input: LoginInput): Promise<AuthResult> => {
    const phone = sanitizePhone(input.phone);
    if (!isValidPhone(phone)) {
      return { ok: false, error: 'Please enter a valid 10-digit phone number.' };
    }
    if (!input.password) {
      return { ok: false, error: 'Please enter your password.' };
    }

    const accounts = readAccounts();
    const account = accounts.find((a) => a.phone === phone);

    if (!account) {
      return {
        ok: false,
        error: 'No account found with this mobile number. Please create an account first.',
      };
    }

    if (account.role !== input.role) {
      const registeredLabel = getRoleLabel(account.role);
      return {
        ok: false,
        error: `This mobile number is registered as a ${registeredLabel}. Please switch to the "${registeredLabel}" option to sign in.`,
      };
    }

    const passwordHash = await hashPassword(input.password);
    if (account.passwordHash !== passwordHash) {
      return {
        ok: false,
        error: 'Incorrect password. Please try again.',
      };
    }

    const sessionUser = toAuthUser(account);
    writeSession(sessionUser);
    setUser(sessionUser);
    return { ok: true, user: sessionUser };
  }, []);

  const signup = useCallback(async (input: SignupInput): Promise<AuthResult> => {
    const name = input.name.trim();
    const phone = sanitizePhone(input.phone);
    const district = input.district.trim();

    if (!name) {
      return { ok: false, error: 'Please enter your full name.' };
    }
    if (!isValidPhone(phone)) {
      return { ok: false, error: 'Please enter a valid 10-digit phone number.' };
    }
    if (!district) {
      return { ok: false, error: 'Please enter your village or district.' };
    }
    if (!input.password || input.password.length < 6) {
      return {
        ok: false,
        error: 'Password must be at least 6 characters long.',
      };
    }

    const accounts = readAccounts();
    const existing = accounts.find((a) => a.phone === phone);
    if (existing) {
      const existingLabel = getRoleLabel(existing.role);
      return {
        ok: false,
        error: `This mobile number is already registered as a ${existingLabel}. Please sign in instead.`,
      };
    }

    const passwordHash = await hashPassword(input.password);
    const newAccount: UserAccount = {
      id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name,
      phone,
      district,
      role: input.role,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    writeAccounts([newAccount, ...accounts]);
    const sessionUser = toAuthUser(newAccount);
    writeSession(sessionUser);
    setUser(sessionUser);
    return { ok: true, user: sessionUser };
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isReady,
      login,
      signup,
      logout,
    }),
    [user, isReady, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
