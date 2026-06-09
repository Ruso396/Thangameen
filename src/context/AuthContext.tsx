import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { STORAGE_KEYS } from '@/src/constants/storage';
import { setAuthToken } from '@/src/services/apiClient';
import type { AuthAdmin, AuthPayload, AuthUser } from '@/src/services/authApi';
import {
  resolveSessionProfile,
  resolveSessionRole,
  validateStoredSession,
  type AppRole,
} from '@/src/utils/authSession';

type AuthContextValue = {
  user: AuthUser | null;
  admin: AuthAdmin | null;
  token: string | null;
  role: AppRole | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isUser: boolean;
  signIn: (payload: AuthPayload) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function clearSessionStorage(): Promise<void> {
  await AsyncStorage.multiRemove([
    STORAGE_KEYS.token,
    STORAGE_KEYS.user,
    STORAGE_KEYS.admin,
    STORAGE_KEYS.role,
  ]);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [admin, setAdmin] = useState<AuthAdmin | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const applySession = useCallback(
    (sessionRole: AppRole, sessionToken: string, profile: AuthUser | AuthAdmin) => {
      setAuthToken(sessionToken);
      setToken(sessionToken);
      setRole(sessionRole);

      if (sessionRole === 'admin') {
        setAdmin(profile as AuthAdmin);
        setUser(null);
      } else {
        setUser(profile as AuthUser);
        setAdmin(null);
      }
    },
    []
  );

  const hydrateSession = useCallback(async () => {
    try {
      const [storedToken, storedUser, storedAdmin, storedRole] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.token),
        AsyncStorage.getItem(STORAGE_KEYS.user),
        AsyncStorage.getItem(STORAGE_KEYS.admin),
        AsyncStorage.getItem(STORAGE_KEYS.role),
      ]);

      if (!storedToken) {
        return;
      }

      const validated = validateStoredSession(storedRole, storedUser, storedAdmin);
      if (!validated) {
        await clearSessionStorage();
        setAuthToken(null);
        return;
      }

      applySession(validated.role, storedToken, (validated.admin ?? validated.user)!);
    } finally {
      setIsLoading(false);
    }
  }, [applySession]);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  const signIn = useCallback(
    async (payload: AuthPayload) => {
      const sessionRole = resolveSessionRole(payload);
      const profile = resolveSessionProfile(payload, sessionRole);

      if (!payload.token || !profile) {
        throw new Error('Invalid login response');
      }

      // Wipe any previous role session before writing (prevents admin→user bleed)
      await clearSessionStorage();

      setAuthToken(payload.token);
      applySession(sessionRole, payload.token, profile);

      await AsyncStorage.setItem(STORAGE_KEYS.token, payload.token);
      await AsyncStorage.setItem(STORAGE_KEYS.role, sessionRole);

      if (sessionRole === 'admin') {
        await AsyncStorage.setItem(STORAGE_KEYS.admin, JSON.stringify(profile));
        await AsyncStorage.removeItem(STORAGE_KEYS.user);
      } else {
        await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(profile));
        await AsyncStorage.removeItem(STORAGE_KEYS.admin);
      }

      // Navigation is handled declaratively by route layouts (<Redirect />).
    },
    [applySession]
  );

  const signOut = useCallback(async () => {
    await clearSessionStorage();
    setToken(null);
    setUser(null);
    setAdmin(null);
    setRole(null);
    setAuthToken(null);
    // Navigation is handled declaratively by route layouts (<Redirect />).
  }, []);

  const value = useMemo(
    () => ({
      user,
      admin,
      token,
      role,
      isLoading,
      isAuthenticated: Boolean(token),
      isAdmin: role === 'admin',
      isUser: role === 'user',
      signIn,
      signOut,
    }),
    [user, admin, token, role, isLoading, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
