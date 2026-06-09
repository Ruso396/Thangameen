import { useState, type ReactNode } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { getBottomNavHeight } from '@/src/components/BottomNavigation';
import LogoutConfirmModal from '@/src/components/LogoutConfirmModal';
import ScreenLayout from '@/src/components/ScreenLayout';
import BellIcon from '@/src/components/svg/BellIcon';
import ChevronRightIcon from '@/src/components/svg/ChevronRightIcon';
import DocumentIcon from '@/src/components/svg/DocumentIcon';
import FilledUserAvatarIcon from '@/src/components/svg/FilledUserAvatarIcon';
import LogoutIcon from '@/src/components/svg/LogoutIcon';
import ShieldCheckIcon from '@/src/components/svg/ShieldCheckIcon';
import { useAuth } from '@/src/context/AuthContext';
import { colors } from '@/src/constants/theme';

const SCREEN_BG = '#FAFAFA';
const CREAM_START = '#FFF9EE';
const CREAM_END = '#FFF3D6';
const ICON_TINT = 'rgba(139,30,45,0.08)';
const SHOP_NAME = 'ThangaMeen Jewellers';

const luxuryShadow = {
  shadowColor: '#1A1A1A',
  shadowOpacity: 0.06,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

type MenuItem = {
  id: string;
  label: string;
  icon: ReactNode;
  action: 'comingSoon' | 'logout';
};

function SettingsRow({
  icon,
  label,
  isLogout,
  showDivider,
  onPress,
}: {
  icon: ReactNode;
  label: string;
  isLogout?: boolean;
  showDivider?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.row, showDivider && styles.rowDivider]} onPress={onPress}>
      <View style={[styles.iconCircle, isLogout && styles.iconCircleLogout]}>{icon}</View>
      <Text style={[styles.rowLabel, isLogout && styles.rowLabelLogout]}>{label}</Text>
      {!isLogout ? (
        <View style={styles.rowChevron}>
          <ChevronRightIcon size={18} color={colors.primaryMaroon} />
        </View>
      ) : null}
    </Pressable>
  );
}

export default function AdminMoreScreen() {
  const insets = useSafeAreaInsets();
  const { admin, signOut } = useAuth();
  const [logoutVisible, setLogoutVisible] = useState(false);
  const scrollBottomPad = getBottomNavHeight(insets.bottom) + 24;

  const showComingSoon = (feature: string) => {
    Alert.alert(feature, 'This feature will be available soon.');
  };

  const menuItems: MenuItem[] = [
    {
      id: 'shop-profile',
      label: 'Shop Profile',
      icon: <DocumentIcon size={22} color={colors.primaryMaroon} />,
      action: 'comingSoon',
    },
    {
      id: 'change-password',
      label: 'Change Password',
      icon: <ShieldCheckIcon size={22} color={colors.primaryMaroon} />,
      action: 'comingSoon',
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: <BellIcon size={22} color={colors.primaryMaroon} />,
      action: 'comingSoon',
    },
  ];

  return (
    <ScreenLayout headerSubtitle="Shop Owner">
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="adminMoreHero" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor={CREAM_START} />
                <Stop offset="100%" stopColor={CREAM_END} />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#adminMoreHero)" rx={26} />
            <Path
              d="M-20 88 C60 62, 140 108, 260 78"
              stroke="rgba(244,196,48,0.22)"
              strokeWidth={2}
              fill="none"
            />
            <Circle cx="42" cy="28" r="3" fill="rgba(244,196,48,0.35)" />
          </Svg>
          <View style={styles.heroContent}>
            <View style={styles.avatarOuter}>
              <View style={styles.avatarCircle}>
                <FilledUserAvatarIcon size={40} color={colors.primaryMaroon} />
              </View>
            </View>
            <View style={styles.heroTextBlock}>
              <Text style={styles.heroWelcome}>Shop</Text>
              <Text style={styles.heroName}>{SHOP_NAME}</Text>
              <Text style={styles.heroOwner}>{admin?.name ?? 'Shop Owner'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Settings</Text>
          <View style={styles.pageAccent} />
        </View>

        <View style={styles.menuCard}>
          {menuItems.map((item, index) => (
            <SettingsRow
              key={item.id}
              icon={item.icon}
              label={item.label}
              showDivider={index < menuItems.length - 1}
              onPress={() => showComingSoon(item.label)}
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
        onConfirm={async () => {
          setLogoutVisible(false);
          await signOut();
        }}
      />
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: SCREEN_BG },
  scrollContent: { paddingHorizontal: 16, paddingTop: 14 },
  heroCard: {
    borderRadius: 26,
    overflow: 'hidden',
    minHeight: 120,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.28)',
    ...luxuryShadow,
  },
  heroContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  avatarOuter: { marginRight: 12 },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,248,231,0.92)',
    borderWidth: 2,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTextBlock: { flex: 1 },
  heroWelcome: { fontSize: 13, color: colors.greyMuted },
  heroName: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.darkText,
    letterSpacing: -0.3,
  },
  heroOwner: { fontSize: 14, color: colors.grey, marginTop: 4, fontWeight: '600' },
  pageHeader: { marginBottom: 18 },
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
  rowLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: colors.darkText,
  },
  rowLabelLogout: {
    color: colors.primaryMaroon,
    fontWeight: '700',
  },
  rowChevron: { flexShrink: 0 },
});
