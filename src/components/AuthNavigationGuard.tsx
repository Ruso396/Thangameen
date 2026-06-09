import { useRouter, useSegments } from 'expo-router';
import { useEffect, useRef } from 'react';

import { ROUTES } from '@/src/constants/routes';
import { useAuth } from '@/src/context/AuthContext';
import {
  getCurrentRouteGroup,
  getHomeRouteForRole,
  type AppRole,
} from '@/src/utils/authSession';

/**
 * Lightweight auth navigation guard.
 * - Sends unauthenticated users to login.
 * - Sends authenticated users off auth screens to their dashboard.
 * Role enforcement inside (tabs) / (admin) layouts uses <Redirect>.
 */
export default function AuthNavigationGuard() {
  const { isLoading, isAuthenticated, role } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const lastRedirectRef = useRef<string | null>(null);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const group = getCurrentRouteGroup(segments);
    const appRole = role as AppRole | null;
    const homeRoute = getHomeRouteForRole(appRole);

    let target: string | null = null;

    if (!isAuthenticated) {
      if (group !== 'auth' && group !== 'public') {
        target = ROUTES.login;
      }
    } else if (group === 'auth') {
      target = homeRoute;
    }

    if (!target || lastRedirectRef.current === target) {
      return;
    }

    lastRedirectRef.current = target;
    router.replace(target as never);
  }, [isLoading, isAuthenticated, role, segments, router]);

  useEffect(() => {
    if (!isAuthenticated) {
      lastRedirectRef.current = null;
    }
  }, [isAuthenticated]);

  return null;
}
