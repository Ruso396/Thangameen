import { ROUTES } from '@/src/constants/routes';
import type { AuthAdmin, AuthPayload, AuthUser } from '@/src/services/authApi';

/**
 * Mobile app navigation roles.
 * Backend admin sub-roles (super_admin, staff_admin) map to app role `admin`.
 * Shop Owner in product terms = admin area. Delivery/wholesaler routes are not built yet.
 */
export type AppRole = 'user' | 'admin';

export function isUserProfile(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const record = value as Record<string, unknown>;
  return typeof record.mobile === 'string' && record.mobile.length > 0;
}

export function isAdminProfile(value: unknown): value is AuthAdmin {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.email === 'string' &&
    record.email.length > 0 &&
    !isUserProfile(value)
  );
}

/**
 * Strict role resolution from API login/register payload.
 * Never infer admin unless BOTH role=admin AND admin profile exist.
 */
export function resolveSessionRole(payload: AuthPayload): AppRole {
  const apiRole = payload.role;

  if (apiRole === 'admin' && payload.admin) {
    return 'admin';
  }

  if (apiRole === 'user' && payload.user) {
    return 'user';
  }

  // Fallback: trust profile shape, never default to admin
  if (payload.user && !payload.admin) {
    return 'user';
  }

  if (payload.admin && !payload.user) {
    return 'admin';
  }

  return 'user';
}

export function resolveSessionProfile(
  payload: AuthPayload,
  role: AppRole
): AuthUser | AuthAdmin | null {
  if (role === 'admin') {
    return payload.admin ?? null;
  }
  return payload.user ?? null;
}

/** Validate persisted session — role must match profile shape */
export function validateStoredSession(
  storedRole: string | null,
  userJson: string | null,
  adminJson: string | null
): { role: AppRole; user: AuthUser | null; admin: AuthAdmin | null } | null {
  let user: AuthUser | null = null;
  let admin: AuthAdmin | null = null;

  if (userJson) {
    try {
      const parsed = JSON.parse(userJson) as unknown;
      if (isUserProfile(parsed)) {
        user = parsed;
      }
    } catch {
      /* ignore corrupt JSON */
    }
  }

  if (adminJson) {
    try {
      const parsed = JSON.parse(adminJson) as unknown;
      if (isAdminProfile(parsed)) {
        admin = parsed;
      }
    } catch {
      /* ignore corrupt JSON */
    }
  }

  // Legacy: admin profile was previously saved under STORAGE_KEYS.user
  if (!admin && userJson && !user) {
    try {
      const legacy = JSON.parse(userJson) as unknown;
      if (isAdminProfile(legacy)) {
        admin = legacy;
      }
    } catch {
      /* ignore */
    }
  }

  if (storedRole === 'admin') {
    if (!admin) {
      return null;
    }
    return { role: 'admin', user: null, admin };
  }

  if (storedRole === 'user' || user) {
    if (!user) {
      return null;
    }
    return { role: 'user', user, admin: null };
  }

  if (admin) {
    return { role: 'admin', user: null, admin };
  }

  return null;
}

export function getHomeRouteForRole(role: AppRole | null): string {
  if (role === 'admin') {
    return ROUTES.adminHome;
  }
  return ROUTES.userHome;
}

/** RBAC: which root segment may this role access? */
export function isSegmentAllowedForRole(
  role: AppRole | null,
  rootSegment: string | undefined
): boolean {
  if (!rootSegment || rootSegment === 'index' || rootSegment === 'modal') {
    return true;
  }
  if (rootSegment === '(auth)' || rootSegment === 'settings') {
    return true;
  }
  if (role === 'admin') {
    return rootSegment === '(admin)';
  }
  if (role === 'user') {
    return rootSegment === '(tabs)';
  }
  return false;
}

export function getUnauthorizedRedirect(role: AppRole | null): string {
  if (!role) {
    return ROUTES.login;
  }
  return getHomeRouteForRole(role);
}

export type RouteGroup = 'auth' | 'tabs' | 'admin' | 'public' | 'none';

/** Map expo-router segments to a coarse route group (avoids `/` ambiguity). */
export function getCurrentRouteGroup(segments: string[]): RouteGroup {
  const root = segments[0];

  if (!root || root === 'index') {
    return 'none';
  }
  if (root === '(auth)') {
    return 'auth';
  }
  if (root === '(tabs)') {
    return 'tabs';
  }
  if (root === '(admin)') {
    return 'admin';
  }
  if (root === 'modal') {
    return 'public';
  }
  return 'public';
}

export function isAtRoleHome(segments: string[], role: AppRole | null): boolean {
  const group = getCurrentRouteGroup(segments);
  if (role === 'admin') {
    return group === 'admin';
  }
  if (role === 'user') {
    return group === 'tabs';
  }
  return false;
}
