import type { ReactNode } from 'react';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getBottomNavHeight } from '@/src/components/BottomNavigation';
import LogoutConfirmModal from '@/src/components/LogoutConfirmModal';
import ScreenLayout from '@/src/components/ScreenLayout';
import BellIcon from '@/src/components/svg/BellIcon';
import ChevronRightIcon from '@/src/components/svg/ChevronRightIcon';
import DocumentIcon from '@/src/components/svg/DocumentIcon';
import LogoutIcon from '@/src/components/svg/LogoutIcon';
import ProfileIcon from '@/src/components/svg/ProfileIcon';
import SettingsIcon from '@/src/components/svg/SettingsIcon';
import ShieldCheckIcon from '@/src/components/svg/ShieldCheckIcon';
import { ROUTES } from '@/src/constants/routes';
import { useAuth } from '@/src/context/AuthContext';
import { colors } from '@/src/constants/theme';

const SCREEN_BG = '#FAFAFA';
const ICON_TINT = 'rgba(139,30,45,0.08)';

const luxuryShadow = {
  shadowColor: '#1A1A1A',
  shadowOpacity: 0.06,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

type SettingsItem = {
  id: string;
  label: string;
  icon: ReactNode;
  action: 'profile' | 'comingSoon' | 'about' | 'logout';
};

const SETTINGS_ITEMS: SettingsItem[] = [
  {
    id: 'edit-profile',
    label: 'Edit Profile',
    icon: <ProfileIcon size={22} color={colors.primaryMaroon} />,
    action: 'profile',
  },
  {
    id: 'change-password',
    label: 'Change Password',
    icon: <SettingsIcon size={22} color={colors.primaryMaroon} />,
    action: 'comingSoon',
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: <BellIcon size={22} color={colors.primaryMaroon} />,
    action: 'comingSoon',
  },
  {
    id: 'privacy',
    label: 'Privacy & Security',
    icon: <ShieldCheckIcon size={22} color={colors.primaryMaroon} />,
    action: 'comingSoon',
  },
  {
    id: 'help',
    label: 'Help & Support',
    icon: <DocumentIcon size={22} color={colors.primaryMaroon} />,
    action: 'comingSoon',
  },
  {
    id: 'terms',
    label: 'Terms & Conditions',
    icon: <DocumentIcon size={22} color={colors.primaryMaroon} />,
    action: 'comingSoon',
  },
  {
    id: 'about',
    label: 'About Us',
    icon: <ShieldCheckIcon size={22} color={colors.primaryMaroon} />,
    action: 'about',
  },
];

function SettingsRow({
  icon,
  label,
  hint,
  isLogout,
  showDivider,
  onPress,
}: {
  icon: ReactNode;
  label: string;
  hint?: string;
  isLogout?: boolean;
  showDivider?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[styles.row, showDivider && styles.rowDivider]}
      onPress={onPress}
    >
      <View style={[styles.iconCircle, isLogout && styles.iconCircleLogout]}>{icon}</View>
      <View style={styles.rowTextBlock}>
        <Text style={[styles.rowLabel, isLogout && styles.rowLabelLogout]}>{label}</Text>
        {hint ? <Text style={styles.rowHint}>{hint}</Text> : null}
      </View>
      {!isLogout ? (
        <View style={styles.rowChevron}>
          <ChevronRightIcon size={18} color={colors.primaryMaroon} />
        </View>
      ) : null}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const [logoutVisible, setLogoutVisible] = useState(false);

  const scrollBottomPad = getBottomNavHeight(insets.bottom) + 24;

  const showComingSoon = (feature: string) => {
    Alert.alert(feature, 'This feature will be available soon.');
  };

  const handleItemPress = (item: SettingsItem) => {
    if (item.action === 'profile') {
      router.push(ROUTES.userProfile as never);
      return;
    }
    if (item.action === 'about') {
      Alert.alert('About ThangaMeen', `Digital Gold Investment\nVersion ${APP_VERSION}`);
      return;
    }
    if (item.action === 'comingSoon') {
      showComingSoon(item.label);
    }
  };

  const handleLogoutConfirm = async () => {
    setLogoutVisible(false);
    await signOut();
  };

  return (
    <ScreenLayout>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Settings</Text>
          <View style={styles.pageAccent} />
        </View>

        <View style={styles.menuCard}>
          {SETTINGS_ITEMS.map((item, index) => (
            <SettingsRow
              key={item.id}
              icon={item.icon}
              label={item.label}
              hint={item.id === 'about' ? `Version ${APP_VERSION}` : undefined}
              showDivider={index < SETTINGS_ITEMS.length - 1}
              onPress={() => handleItemPress(item)}
            />
          ))}
        </View>

        <View style={styles.logoutCard}>
          <SettingsRow
            icon={<LogoutIcon size={24} color={colors.goldDark} />}
            label="Logout"
            isLogout
            onPress={() => setLogoutVisible(true)}
          />
        </View>
      </ScrollView>

      <LogoutConfirmModal
        visible={logoutVisible}
        onCancel={() => setLogoutVisible(false)}
        onConfirm={handleLogoutConfirm}
      />
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: SCREEN_BG,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  pageHeader: {
    marginBottom: 18,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.darkText,
    letterSpacing: -0.3,
  },
  pageAccent: {
    width: 40,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.primaryMaroon,
    marginTop: 8,
  },
  menuCard: {
    backgroundColor: colors.white,
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
    marginBottom: 14,
    ...luxuryShadow,
  },
  logoutCard: {
    backgroundColor: colors.white,
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.2)',
    ...luxuryShadow,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: ICON_TINT,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    flexShrink: 0,
  },
  iconCircleLogout: {
    backgroundColor: 'rgba(244,196,48,0.15)',
  },
  rowTextBlock: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.darkText,
  },
  rowLabelLogout: {
    color: colors.primaryMaroon,
    fontWeight: '700',
  },
  rowHint: {
    fontSize: 12,
    color: colors.greyMuted,
    marginTop: 2,
  },
  rowChevron: {
    flexShrink: 0,
    justifyContent: 'center',
  },
});
