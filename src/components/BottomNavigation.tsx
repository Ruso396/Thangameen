import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import type { ComponentType, ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { initialWindowMetrics } from 'react-native-safe-area-context';

import footerIcon from '../../assets/images/footerico.png';
import GrowthIcon from '@/src/components/svg/GrowthIcon';
import HomeIcon from '@/src/components/svg/HomeIcon';
import PeopleIcon from '@/src/components/svg/PeopleIcon';
import ProfileIcon from '@/src/components/svg/ProfileIcon';
import ReceiptIcon from '@/src/components/svg/ReceiptIcon';
import SettingsIcon from '@/src/components/svg/SettingsIcon';
import { floatShadow, colors } from '@/src/constants/theme';

const NAV_HEIGHT = 75;
const FLOAT_SIZE = 72;

type TabIconProps = {
  size?: number;
  color: string;
  isActive: boolean;
};

type TabConfig = {
  routeName: string;
  label: string;
  Icon: ComponentType<TabIconProps>;
  iconSize?: number;
};

type NavVariant = 'customer' | 'admin';

type Props = BottomTabBarProps & {
  variant?: NavVariant;
};

const CUSTOMER_LEFT: TabConfig[] = [
  { routeName: 'index', label: 'Home', Icon: HomeIcon, iconSize: 25 },
  { routeName: 'transactions', label: 'Transactions', Icon: ReceiptIcon },
];

const CUSTOMER_RIGHT: TabConfig[] = [
  { routeName: 'profile', label: 'Profile', Icon: ProfileIcon },
  { routeName: 'settings', label: 'Settings', Icon: SettingsIcon },
];

const ADMIN_LEFT: TabConfig[] = [
  { routeName: 'index', label: 'Dashboard', Icon: HomeIcon, iconSize: 25 },
  { routeName: 'orders', label: 'Orders', Icon: ReceiptIcon },
];

const ADMIN_RIGHT: TabConfig[] = [
  { routeName: 'customers', label: 'Customers', Icon: PeopleIcon, iconSize: 22 },
  { routeName: 'more', label: 'More', Icon: SettingsIcon },
];

const NAV_CONFIG: Record<
  NavVariant,
  {
    left: TabConfig[];
    right: TabConfig[];
    centerRoute: string;
    centerLabel: string;
    centerIcon: 'image' | 'growth';
  }
> = {
  customer: {
    left: CUSTOMER_LEFT,
    right: CUSTOMER_RIGHT,
    centerRoute: 'buy-gold',
    centerLabel: 'Buy Gold',
    centerIcon: 'image',
  },
  admin: {
    left: ADMIN_LEFT,
    right: ADMIN_RIGHT,
    centerRoute: 'rates',
    centerLabel: 'Rates',
    centerIcon: 'growth',
  },
};

type TabProps = {
  icon: ReactNode;
  label: string;
  active: boolean;
  onPress: () => void;
};

function Tab({ icon, label, active, onPress }: TabProps) {
  return (
    <Pressable style={styles.tab} onPress={onPress}>
      {icon}
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
    </Pressable>
  );
}

function BottomNavigation({ state, navigation, variant = 'customer' }: Props) {
  // Use static inset — tabBar render context can break useSafeAreaInsets() hooks.
  const insetsBottom = initialWindowMetrics?.insets.bottom ?? 0;
  const activeRouteName = state.routes[state.index]?.name;
  const config = NAV_CONFIG[variant];

  const onTabPress = (routeName: string) => {
    const route = state.routes.find((r) => r.name === routeName);
    if (!route) {
      return;
    }

    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });

    if (!event.defaultPrevented) {
      navigation.navigate(route.name, route.params);
    }
  };

  const renderTab = (tabConfig: TabConfig) => {
    const isActive = activeRouteName === tabConfig.routeName;
    const iconColor = isActive ? colors.primaryMaroon : colors.greyLight;
    const { Icon } = tabConfig;

    return (
      <Tab
        key={tabConfig.routeName}
        icon={<Icon size={tabConfig.iconSize ?? 22} color={iconColor} isActive={isActive} />}
        label={tabConfig.label}
        active={isActive}
        onPress={() => onTabPress(tabConfig.routeName)}
      />
    );
  };

  return (
    <View style={[styles.wrapper, { paddingBottom: insetsBottom }]}>
      <View style={styles.bar}>
        {config.left.map(renderTab)}

        <View style={styles.centerSlot}>
          <Pressable
            style={[styles.floatingButton, floatShadow]}
            onPress={() => onTabPress(config.centerRoute)}
          >
            {config.centerIcon === 'image' ? (
              <Image source={footerIcon} resizeMode="contain" style={styles.footerIcon} />
            ) : (
              <GrowthIcon size={28} color={colors.white} />
            )}
            <Text style={styles.centerLabel}>{config.centerLabel}</Text>
          </Pressable>
        </View>

        {config.right.map(renderTab)}
      </View>
    </View>
  );
}

export function UserTabBar(props: BottomTabBarProps) {
  return <BottomNavigation {...props} variant="customer" />;
}

export function AdminTabBar(props: BottomTabBarProps) {
  return <BottomNavigation {...props} variant="admin" />;
}

export default BottomNavigation;

export function getBottomNavHeight(insetsBottom: number) {
  return NAV_HEIGHT + insetsBottom + FLOAT_SIZE / 2 - 8;
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  bar: {
    height: NAV_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: colors.greyLight,
  },
  tabLabelActive: {
    color: colors.primaryMaroon,
    fontWeight: '600',
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -FLOAT_SIZE / 2 + 4,
  },
  floatingButton: {
    width: FLOAT_SIZE,
    height: FLOAT_SIZE,
    borderRadius: FLOAT_SIZE / 2,
    backgroundColor: colors.primaryMaroon,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateY: -10 }],
  },
  footerIcon: {
    width: 30,
    height: 30,
  },
  centerLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 2,
  },
});
