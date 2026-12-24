/**
 * Client-side prototype role-based authentication layer.
 * NOTE: This uses localStorage + Web Crypto SHA-256 strictly for local prototyping.
 * In Phase 2, migrate account storage, password hashing (bcrypt/scrypt), and
 * session tokens to Firebase Auth or a secure backend database.
 */

export type UserRole = 'farmer' | 'consumer';

export interface UserAccount {
  id: string;
  name: string;
  phone: string;
  district: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
}

export type AuthUser = Omit<UserAccount, 'passwordHash'>;

export const AUTH_STORAGE_KEYS = {
  accounts: 'km360_auth_accounts',
  session: 'km360_auth_session',
} as const;

export const PHONE_REGEX = /^\d{10}$/;

export function sanitizePhone(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 10);
}

export function isValidPhone(phone: string): boolean {
  return PHONE_REGEX.test(phone);
}

export function getRoleLabel(role: UserRole): string {
  return role === 'farmer' ? 'Farmer' : 'Buyer / Consumer';
}

export async function hashPassword(password: string): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Web Crypto API is unavailable in this browser.');
  }
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function readAccounts(): UserAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEYS.accounts);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UserAccount[]) : [];
  } catch {
    return [];
  }
}

export function writeAccounts(accounts: UserAccount[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      AUTH_STORAGE_KEYS.accounts,
      JSON.stringify(accounts)
    );
  } catch {
    // Ignore storage quota or private-browsing errors gracefully
  }
}

export function readSession(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEYS.session);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (
      parsed &&
      parsed.id &&
      parsed.phone &&
      (parsed.role === 'farmer' || parsed.role === 'consumer')
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function writeSession(user: AuthUser): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEYS.session, JSON.stringify(user));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function clearSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEYS.session);
  } catch {
    // Ignore storage errors gracefully
  }
}

export function toAuthUser(account: UserAccount): AuthUser {
  const { passwordHash: _ignored, ...safeUser } = account;
  void _ignored;
  return safeUser;
}
