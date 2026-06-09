import { Tabs } from 'expo-router';

import { UserTabBar } from '@/src/components/BottomNavigation';
import DrawerMenu from '@/src/components/DrawerMenu';
import { DrawerProvider } from '@/src/context/DrawerContext';

export default function UserTabsLayout() {
  return (
    <DrawerProvider>
      <DrawerMenu />
      <Tabs
        tabBar={(props) => <UserTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarStyle: { display: 'none' },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="transactions" options={{ title: 'Transactions' }} />
        <Tabs.Screen name="buy-gold" options={{ title: 'Buy Gold' }} />
        <Tabs.Screen name="buy-silver" options={{ href: null, title: 'Buy Silver' }} />
        <Tabs.Screen name="wallet" options={{ href: null, title: 'Wallet' }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
        <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
      </Tabs>
    </DrawerProvider>
  );
}
