export const STORAGE_KEYS = {
  token: 'token',
  /** Customer/end-user profile JSON */
  user: 'user',
  /** Admin / shop-owner profile JSON (separate from user to prevent RBAC bleed) */
  admin: 'admin_profile',
  role: 'role',
} as const;
