import type { ReactNode } from 'react';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { getBottomNavHeight } from '@/src/components/BottomNavigation';
import ScreenLayout from '@/src/components/ScreenLayout';
import CalendarIcon from '@/src/components/svg/CalendarIcon';
import ChevronRightIcon from '@/src/components/svg/ChevronRightIcon';
import CheckCircleIcon from '@/src/components/svg/CheckCircleIcon';
import DocumentIcon from '@/src/components/svg/DocumentIcon';
import FilledUserAvatarIcon from '@/src/components/svg/FilledUserAvatarIcon';
import ProfileIcon from '@/src/components/svg/ProfileIcon';
import ShieldCheckIcon from '@/src/components/svg/ShieldCheckIcon';
import { useAuth } from '@/src/context/AuthContext';
import { colors } from '@/src/constants/theme';
import { getProfile } from '@/src/services/userApi';

import goldBarImage from '../../assets/images/goldbar.png';

const SCREEN_BG = '#FAFAFA';
const CREAM_START = '#FFF9EE';
const CREAM_END = '#FFF3D6';
const ICON_TINT = 'rgba(139,30,45,0.08)';

const luxuryShadow = {
  shadowColor: '#1A1A1A',
  shadowOpacity: 0.06,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

type ProfileData = {
  name?: string;
  email?: string;
  mobile?: string;
  member_since?: string;
};

function formatMemberSince(value?: string): string {
  if (!value?.trim()) {
    return '-';
  }
  const date = new Date(value.includes('T') ? value : value.replace(' ', 'T'));
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function HeroWavePattern() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
      <Path
        d="M-20 88 C60 62, 140 108, 260 78 C380 48, 460 96, 560 72"
        stroke="rgba(244,196,48,0.22)"
        strokeWidth={2}
        fill="none"
      />
      <Path
        d="M-30 108 C50 82, 150 128, 280 98 C410 68, 500 116, 620 90"
        stroke="rgba(244,196,48,0.14)"
        strokeWidth={1.5}
        fill="none"
      />
      <Circle cx="42" cy="28" r="3" fill="rgba(244,196,48,0.35)" />
      <Circle cx="78" cy="52" r="2" fill="rgba(244,196,48,0.28)" />
      <Circle cx="118" cy="34" r="2.5" fill="rgba(244,196,48,0.3)" />
    </Svg>
  );
}

function PhoneIcon({ size = 20, color = colors.primaryMaroon }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6.5 4H9L10.2 8.1L8.4 9.2C9.4 11.5 11.5 13.6 13.8 14.6L14.9 12.8L19 14V16.5C19 17.3 18.3 18 17.5 18C10.4 18 6 13.6 6 6.5C6 5.7 6.7 5 7.5 5H6.5V4Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function AccountDetailRow({
  icon,
  label,
  value,
  showDivider,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  showDivider?: boolean;
}) {
  return (
    <Pressable style={[styles.detailRow, showDivider && styles.detailRowDivider]}>
      <View style={styles.detailIconCircle}>{icon}</View>
      <View style={styles.detailTextBlock}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue} numberOfLines={2}>
          {value}
        </Text>
      </View>
      <View style={styles.detailChevron}>
        <ChevronRightIcon size={18} color={colors.primaryMaroon} />
      </View>
    </Pressable>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user: authUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<ProfileData | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getProfile();
      setProfile(res.data as ProfileData);
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const scrollBottomPad = getBottomNavHeight(insets.bottom) + 24;

  const metrics = useMemo(
    () => ({
      name: profile?.name?.trim() || authUser?.name?.trim() || 'Member',
      email: profile?.email?.trim() || authUser?.email?.trim() || '-',
      mobile: profile?.mobile?.trim() || authUser?.mobile?.trim() || '-',
      memberSince: formatMemberSince(profile?.member_since ?? authUser?.member_since),
    }),
    [profile, authUser]
  );

  if (loading) {
    return (
      <ScreenLayout>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primaryMaroon} size="large" />
        </View>
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="profileHeroCream" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor={CREAM_START} />
                <Stop offset="55%" stopColor={CREAM_END} />
                <Stop offset="100%" stopColor="#FFEFC8" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#profileHeroCream)" rx={26} />
          </Svg>
          <HeroWavePattern />
          <View style={styles.heroGlassOverlay} />

          <View style={styles.heroContent}>
            <View style={styles.heroLeft}>
              <View style={styles.avatarOuter}>
                <View style={styles.avatarCircle}>
                  <FilledUserAvatarIcon size={40} color={colors.primaryMaroon} />
                </View>
                <View style={styles.avatarShield}>
                  <ShieldCheckIcon size={14} color={colors.white} />
                </View>
              </View>

              <View style={styles.heroTextBlock}>
                <Text style={styles.heroWelcome}>Welcome back,</Text>
                <Text style={styles.heroName} numberOfLines={1}>
                  {metrics.name}
                </Text>
                <View style={styles.verifiedBadge}>
                  <CheckCircleIcon size={14} color={colors.goldDark} />
                  <Text style={styles.verifiedText}>Verified Member</Text>
                </View>
              </View>
            </View>

            <Image source={goldBarImage} style={styles.heroGoldImage} resizeMode="contain" />
          </View>
        </View>

        <View style={styles.sectionTitleWrap}>
          <Text style={styles.sectionTitle}>
            <Text style={styles.sectionTitleAccent}>Account</Text> Details
          </Text>
          <View style={styles.sectionAccent} />
        </View>

        <View style={styles.detailsCard}>
          <AccountDetailRow
            icon={<ProfileIcon size={22} color={colors.primaryMaroon} />}
            label="Name"
            value={metrics.name}
            showDivider
          />
          <AccountDetailRow
            icon={<DocumentIcon size={22} color={colors.primaryMaroon} />}
            label="Email"
            value={metrics.email}
            showDivider
          />
          <AccountDetailRow
            icon={<PhoneIcon size={20} color={colors.primaryMaroon} />}
            label="Mobile Number"
            value={metrics.mobile}
            showDivider
          />
          <AccountDetailRow
            icon={<CalendarIcon size={22} color={colors.primaryMaroon} />}
            label="Member Since"
            value={metrics.memberSince}
          />

          <View style={styles.secureBanner}>
            <View style={styles.secureIconWrap}>
              <ShieldCheckIcon size={22} color={colors.white} />
            </View>
            <View style={styles.secureTextBlock}>
              <Text style={styles.secureTitle}>Your account is secure</Text>
              <Text style={styles.secureSubtitle}>We keep your information safe</Text>
            </View>
            <View style={styles.secureWatermark}>
              <ShieldCheckIcon size={56} color="rgba(139,30,45,0.08)" />
            </View>
          </View>
        </View>
      </ScrollView>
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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderRadius: 26,
    overflow: 'hidden',
    minHeight: 148,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.28)',
    ...luxuryShadow,
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },
  heroGlassOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  heroContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 16,
    minHeight: 148,
  },
  heroLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
    paddingRight: 8,
  },
  avatarOuter: {
    marginRight: 12,
    flexShrink: 0,
  },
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
  avatarShield: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primaryMaroon,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  heroTextBlock: {
    flex: 1,
    minWidth: 0,
  },
  heroWelcome: {
    fontSize: 13,
    color: colors.greyMuted,
    marginBottom: 2,
  },
  heroName: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.darkText,
    letterSpacing: -0.3,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.goldDark,
  },
  heroGoldImage: {
    width: 92,
    height: 88,
    flexShrink: 0,
  },
  sectionTitleWrap: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.darkText,
    letterSpacing: -0.2,
  },
  sectionTitleAccent: {
    color: colors.primaryMaroon,
  },
  sectionAccent: {
    width: 36,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.primaryMaroon,
    marginTop: 6,
  },
  detailsCard: {
    backgroundColor: colors.white,
    borderRadius: 26,
    paddingTop: 6,
    paddingBottom: 0,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
    marginBottom: 8,
    ...luxuryShadow,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  detailRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detailIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: ICON_TINT,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    flexShrink: 0,
  },
  detailTextBlock: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: colors.greyMuted,
    marginBottom: 3,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.darkText,
  },
  detailChevron: {
    flexShrink: 0,
    justifyContent: 'center',
  },
  secureBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(139,30,45,0.06)',
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginTop: 4,
    overflow: 'hidden',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  secureIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryMaroon,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    flexShrink: 0,
  },
  secureTextBlock: {
    flex: 1,
    minWidth: 0,
    zIndex: 1,
  },
  secureTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryMaroon,
  },
  secureSubtitle: {
    fontSize: 12,
    color: colors.greyMuted,
    marginTop: 3,
  },
  secureWatermark: {
    position: 'absolute',
    right: 12,
    top: 8,
  },
});
