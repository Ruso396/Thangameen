/**
 * Canonical Expo Router paths (verified against .expo/types/router.d.ts).
 * Use these for all router.replace / router.push / Redirect href values.
 */
export const ROUTES = {
  login: '/(auth)/login',
  register: '/(auth)/register',
  /** User home — maps to app/(tabs)/index.tsx */
  userHome: '/(tabs)',
  userBuyGold: '/(tabs)/buy-gold',
  userBuySilver: '/(tabs)/buy-silver',
  userWallet: '/(tabs)/wallet',
  userTransactions: '/(tabs)/transactions',
  userProfile: '/(tabs)/profile',
  userSettings: '/(tabs)/settings',
  /** Admin home — maps to app/(admin)/(tabs)/index.tsx */
  adminHome: '/(admin)/(tabs)',
  adminRates: '/(admin)/(tabs)/rates',
  adminOrders: '/(admin)/(tabs)/orders',
  adminCustomers: '/(admin)/(tabs)/customers',
  adminMore: '/(admin)/(tabs)/more',
  adminOrderDetail: (id: string | number) => `/(admin)/orders/${id}` as const,
  adminCustomerDetail: (id: string | number) => `/(admin)/customers/${id}` as const,
  settingsAlias: '/settings',
} as const;
