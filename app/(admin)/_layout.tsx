import { Stack } from 'expo-router';

import DrawerMenu from '@/src/components/DrawerMenu';
import { DrawerProvider } from '@/src/context/DrawerContext';

export default function AdminLayout() {
  return (
    <DrawerProvider>
      <DrawerMenu />
      <Stack screenOptions={{ headerShown: false }} />
    </DrawerProvider>
  );
}
