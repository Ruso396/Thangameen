import { Redirect } from 'expo-router';

import { ROUTES } from '@/src/constants/routes';
import { useAuth } from '@/src/context/AuthContext';
import { getHomeRouteForRole } from '@/src/utils/authSession';

export default function SettingsAlias() {
  const { isAuthenticated, role, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Redirect href={ROUTES.login as never} />;
  }

  if (role === 'admin') {
    return <Redirect href={ROUTES.adminMore as never} />;
  }

  return <Redirect href={ROUTES.userSettings as never} />;
}
