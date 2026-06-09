import { Redirect } from 'expo-router';

import { ROUTES } from '@/src/constants/routes';
import { useAuth } from '@/src/context/AuthContext';
import { getHomeRouteForRole } from '@/src/utils/authSession';

/** Bootstrap route — sends guests to login; signed-in users are routed by Stack.Protected. */
export default function Index() {
  const { isAuthenticated, role, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Redirect href={ROUTES.login as never} />;
  }

  return <Redirect href={getHomeRouteForRole(role) as never} />;
}
