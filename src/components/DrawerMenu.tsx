import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import LogoutConfirmModal from '@/src/components/LogoutConfirmModal';
import ChevronRightIcon from '@/src/components/svg/ChevronRightIcon';
import LogoutIcon from '@/src/components/svg/LogoutIcon';
import FilledUserAvatarIcon from '@/src/components/svg/FilledUserAvatarIcon';
import ProfileIcon from '@/src/components/svg/ProfileIcon';
import SettingsIcon from '@/src/components/svg/SettingsIcon';
import ShieldCheckIcon from '@/src/components/svg/ShieldCheckIcon';
import WalletIcon from '@/src/components/svg/WalletIcon';
import { ROUTES } from '@/src/constants/routes';
import { colors } from '@/src/constants/theme';
import { useAuth } from '@/src/context/AuthContext';
import { useDrawer } from '@/src/context/DrawerContext';
import { getProfile } from '@/src/services/userApi';

import goldFishLogo from '../../assets/images/goldfish.png';
import goldBarImage from '../../assets/images/goldbar.png';
import silverBarImage from '../../assets/images/silverbar.png';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;
const DRAWER_WIDTH = SCREEN_WIDTH * 0.7;

const DRAWER_GRADIENT_START = '#8B1E2D';
const DRAWER_GRADIENT_MID = '#9E102B';
const DRAWER_GRADIENT_END = '#6D0F1E';
const DRAWER_GOLD = '#F4C430';
const DRAWER_DIVIDER = 'rgba(255,255,255,0.08)';
const SHOP_NAME = 'ThangaMeen Jewellers';

type MenuIconType = 'gold' | 'silver' | 'wallet' | 'profile' | 'settings' | 'logout';

type DrawerItem = {
  label: string;
  route?: string;
  action?: 'logout';
  icon: MenuIconType;
};

type DrawerSection = {
  title: string;
  items: DrawerItem[];
};

const CUSTOMER_MENU_SECTIONS: DrawerSection[] = [
  {
    title: 'QUICK ACTIONS',
    items: [
      { label: 'Buy Gold', route: ROUTES.userBuyGold, icon: 'gold' },
      { label: 'Buy Silver', route: ROUTES.userBuySilver, icon: 'silver' },
    ],
  },
  {
    title: 'ACCOUNT',
    items: [
      { label: 'Wallet', route: ROUTES.userWallet, icon: 'wallet' },
      { label: 'Settings', route: ROUTES.userSettings, icon: 'settings' },
      { label: 'Logout', action: 'logout', icon: 'logout' },
    ],
  },
];

const ADMIN_MENU_SECTIONS: DrawerSection[] = [
  {
    title: 'ACCOUNT',
    items: [
      { label: 'Profile', route: ROUTES.adminMore, icon: 'profile' },
      { label: 'Settings', route: ROUTES.adminMore, icon: 'settings' },
      { label: 'Logout', action: 'logout', icon: 'logout' },
    ],
  },
];

const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

function DrawerGradient() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id="drawerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={DRAWER_GRADIENT_START} />
          <Stop offset="50%" stopColor={DRAWER_GRADIENT_MID} />
          <Stop offset="100%" stopColor={DRAWER_GRADIENT_END} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#drawerGrad)" />
    </Svg>
  );
}

function MenuIcon({ type, isLogout }: { type: MenuIconType; isLogout?: boolean }) {
  const iconColor = isLogout ? DRAWER_GOLD : colors.white;

  if (type === 'gold') {
    return (
      <Image source={goldBarImage} style={styles.assetIcon} resizeMode="contain" />
    );
  }

  if (type === 'silver') {
    return (
      <Image source={silverBarImage} style={styles.assetIcon} resizeMode="contain" />
    );
  }

  if (type === 'wallet') {
    return <WalletIcon size={22} color={iconColor} />;
  }

  if (type === 'settings') {
    return <SettingsIcon size={22} color={iconColor} />;
  }

  if (type === 'profile') {
    return <ProfileIcon size={22} color={iconColor} />;
  }

  return <LogoutIcon size={26} color={DRAWER_GOLD} />;
}

type MenuRowProps = {
  item: DrawerItem;
  onPress: () => void;
};

function MenuRow({ item, onPress }: MenuRowProps) {
  const isLogout = item.action === 'logout';
  const labelColor = isLogout ? DRAWER_GOLD : colors.white;
  const chevronColor = isLogout ? DRAWER_GOLD : colors.white;

  return (
    <Pressable onPress={onPress}>
      {({ pressed }) => (
        <View style={[styles.menuRow, pressed && styles.menuRowPressed]}>
          <View style={styles.iconContainer}>
            <MenuIcon type={item.icon} isLogout={isLogout} />
          </View>
          <Text style={[styles.menuLabel, { color: labelColor }]}>{item.label}</Text>
          <View style={styles.menuSpacer} />
          <ChevronRightIcon size={22} color={chevronColor} />
        </View>
      )}
    </Pressable>
  );
}

export default function DrawerMenu() {
  const { isOpen, closeDrawer } = useDrawer();
  const { user, admin, role, signOut } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profileName, setProfileName] = useState<string | null>(null);
  const [profileEmail, setProfileEmail] = useState<string | null>(null);

  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isOpen) {
      setModalVisible(true);
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 250,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 250,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
      return;
    }

    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -DRAWER_WIDTH,
        duration: 250,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 250,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        setModalVisible(false);
      }
    });
  }, [isOpen, slideAnim, backdropAnim]);

  useEffect(() => {
    if (!isOpen || !user || role === 'admin') {
      return;
    }

    let cancelled = false;

    getProfile()
      .then((res) => {
        if (cancelled || !res.data) {
          return;
        }
        const data = res.data as Record<string, string | undefined>;
        if (data.name) {
          setProfileName(data.name);
        }
        if (data.email) {
          setProfileEmail(data.email);
        }
        const avatar =
          data.profile_image ?? data.avatar_url ?? data.avatar ?? null;
        if (avatar) {
          setProfileImage(String(avatar));
        }
      })
      .catch(() => {
        /* fall back to auth context */
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, user]);

  const displayName =
    role === 'admin'
      ? admin?.name ?? admin?.email ?? ''
      : profileName ?? user?.name ?? '';
  const displayEmail =
    role === 'admin' ? SHOP_NAME : profileEmail ?? user?.email ?? '';
  const displayRole = role === 'admin' ? 'Admin' : 'User';
  const activeMenuSections =
    role === 'admin' ? ADMIN_MENU_SECTIONS : CUSTOMER_MENU_SECTIONS;

  const handlePress = (item: DrawerItem) => {
    if (item.action === 'logout') {
      closeDrawer();
      setLogoutVisible(true);
      return;
    }

    if (item.route) {
      closeDrawer();
      router.push(item.route as never);
    }
  };

  const handleLogout = async () => {
    setLogoutVisible(false);
    closeDrawer();
    await signOut();
  };

  return (
    <>
      <Modal
        visible={modalVisible}
        transparent
        animationType="none"
        onRequestClose={closeDrawer}
      >
        <View style={styles.root}>
          <Animated.View style={[styles.backdropWrap, { opacity: backdropAnim }]}>
            <Pressable style={styles.backdropPress} onPress={closeDrawer} />
          </Animated.View>

          <Animated.View
            style={[
              styles.drawer,
              {
                width: DRAWER_WIDTH,
                height: SCREEN_HEIGHT,
                transform: [{ translateX: slideAnim }],
              },
            ]}
          >
            <DrawerGradient />

            <View style={[styles.drawerContent, { paddingTop: insets.top + 20 }]}>
              <ScrollView
                style={styles.scrollArea}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
              >
                <View style={styles.brandHeader}>
                  <Image
                    source={goldFishLogo}
                    style={styles.brandLogo}
                    resizeMode="contain"
                    fadeDuration={0}
                  />
                  <View style={styles.brandTextBlock}>
                    <Text style={styles.brandTitle}>ThangaMeen</Text>
                    <Text style={styles.brandSubtitle}>Digital Gold</Text>
                  </View>
                </View>

                <View style={styles.profileSection}>
                <View style={styles.avatarOuter}>
                  <View style={styles.avatarRing}>
                    {profileImage ? (
                      <Image
                        source={{ uri: profileImage }}
                        style={styles.avatarImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.avatarPlaceholder}>
                        <FilledUserAvatarIcon size={32} />
                      </View>
                    )}
                  </View>
                </View>
                  <View style={styles.profileTextBlock}>
                    {displayName ? (
                      <Text style={styles.profileName} numberOfLines={1}>
                        {displayName}
                      </Text>
                    ) : null}
                    <Text style={styles.profileRole}>{displayRole}</Text>
                    {displayEmail ? (
                      <Text style={styles.profileEmail} numberOfLines={2}>
                        {displayEmail}
                      </Text>
                    ) : null}
                  </View>
                </View>

                <View style={styles.profileDivider} />

                {activeMenuSections.map((section, sectionIndex) => (
                  <View
                    key={section.title}
                    style={[styles.section, sectionIndex > 0 && styles.sectionSpacing]}
                  >
                    <Text style={styles.sectionTitle}>{section.title}</Text>
                    {section.items.map((item) => (
                      <View key={item.label}>
                        <MenuRow item={item} onPress={() => handlePress(item)} />
                        <View style={styles.rowDivider} />
                      </View>
                    ))}
                  </View>
                ))}
              </ScrollView>

              <View
                style={[
                  styles.footerContainer,
                  {
                    paddingTop: 16,
                    paddingBottom: insets.bottom + 20,
                  },
                ]}
              >
                <View style={styles.footerDivider} />
                <View style={styles.footer}>
                  <ShieldCheckIcon size={28} color={DRAWER_GOLD} />
                  <Text style={styles.footerVersion}>Version {APP_VERSION}</Text>
                  <Text style={styles.footerPowered}>Powered by ThangaMeen</Text>
                </View>
              </View>
            </View>
          </Animated.View>
        </View>
      </Modal>

      <LogoutConfirmModal
        visible={logoutVisible}
        onCancel={() => setLogoutVisible(false)}
        onConfirm={handleLogout}
      />
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  backdropWrap: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  backdropPress: {
    flex: 1,
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    height: '100%',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 16,
    shadowOffset: { width: 4, height: 0 },
    elevation: 12,
    zIndex: 2,
  },
  drawerContent: {
    flex: 1,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  brandLogo: {
    width: 56,
    height: 56,
    marginRight: 10,
  },
  brandTextBlock: {
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.2,
    lineHeight: 28,
    flexShrink: 0,
  },
  brandSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 0,
  },
  avatarOuter: {
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.22,
    shadowRadius: 6,
    elevation: 5,
  },
  avatarRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: DRAWER_GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 64,
    height: 64,
  },
  avatarPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileTextBlock: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  profileName: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.white,
    marginBottom: 4,
  },
  profileRole: {
    fontSize: 13,
    fontWeight: '600',
    color: DRAWER_GOLD,
    marginBottom: 6,
  },
  profileEmail: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 19,
  },
  profileDivider: {
    height: 1,
    backgroundColor: DRAWER_DIVIDER,
    marginTop: 18,
    marginBottom: 20,
  },
  section: {
    marginBottom: 12,
  },
  sectionSpacing: {
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
    color: DRAWER_GOLD,
    textTransform: 'uppercase',
    marginBottom: 14,
  },
  menuRow: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuRowPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.20)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  assetIcon: {
    width: 24,
    height: 24,
  },
  menuLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
  },
  menuSpacer: {
    flex: 1,
  },
  rowDivider: {
    height: 1,
    backgroundColor: DRAWER_DIVIDER,
  },
  footerContainer: {
    paddingHorizontal: 24,
    backgroundColor: 'transparent',
    justifyContent: 'flex-end',
    marginBottom: 40,
  },
  footerDivider: {
    height: 1,
    width: '82%',
    backgroundColor: DRAWER_DIVIDER,
    marginBottom: 8,
    alignSelf: 'center',
  },
  footer: {
    alignItems: 'center',
  },
  footerVersion: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.white,
    marginTop: 6,
  },
  footerPowered: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
});
