import { useRouter } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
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

import AdminOrderCard from '@/src/components/admin/AdminOrderCard';
import { ROUTES } from '@/src/constants/routes';
import { getBottomNavHeight } from '@/src/components/BottomNavigation';
import ScreenLayout from '@/src/components/ScreenLayout';
import GoldBarIcon from '@/src/components/svg/GoldBarIcon';
import PeopleIcon from '@/src/components/svg/PeopleIcon';
import ReceiptIcon from '@/src/components/svg/ReceiptIcon';
import SilverBarIcon from '@/src/components/svg/SilverBarIcon';
import { cardShadow, colors, homeCardGap } from '@/src/constants/theme';
import { useAuth } from '@/src/context/AuthContext';
import { getAuthToken } from '@/src/services/apiClient';
import { getAdminDashboard } from '@/src/services/adminApi';
import type { AdminDashboardData } from '@/src/types/admin';
import { formatDateTime, formatGramsDisplay, formatRateInr } from '@/src/utils/format';

import goldBarImage from '../../../assets/images/goldbar.png';

const CREAM_START = '#FFF9EE';
const CREAM_END = '#FFF3D6';

const luxuryShadow = {
  shadowColor: '#1A1A1A',
  shadowOpacity: 0.06,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

function todayLabel() {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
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
      <Circle cx="42" cy="28" r="3" fill="rgba(244,196,48,0.35)" />
    </Svg>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function QuickAction({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: ReactNode;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.quickItem} onPress={onPress}>
      {icon}
      <Text style={styles.quickLabel}>{label}</Text>
    </Pressable>
  );
}

export default function AdminDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { admin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!getAuthToken()) return;
    setLoading(true);
    try {
      const res = await getAdminDashboard();
      setDashboard((res.data as AdminDashboardData) ?? null);
    } catch {
      setDashboard(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  const goldRate = dashboard?.today_gold_rates?.find((r) => r.carat === '24');
  const silverRate = dashboard?.today_silver_rate;
  const scrollBottomPad = getBottomNavHeight(insets.bottom) + 40;
  const todayOrders = dashboard?.today_purchases?.count ?? 0;

  if (loading) {
    return (
      <ScreenLayout headerSubtitle="Shop Owner">
        <View style={styles.center}>
          <ActivityIndicator color={colors.primaryMaroon} size="large" />
        </View>
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout headerSubtitle="Shop Owner">
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: scrollBottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="adminHeroCream" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor={CREAM_START} />
                <Stop offset="100%" stopColor={CREAM_END} />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#adminHeroCream)" rx={26} />
          </Svg>
          <HeroWavePattern />
          <View style={styles.heroGlassOverlay} />
          <View style={styles.heroContent}>
            <View style={styles.heroTextBlock}>
              <Text style={styles.heroWelcome}>Welcome back,</Text>
              <Text style={styles.heroName}>{admin?.name ?? 'Shop Owner'}</Text>
              <Text style={styles.heroDate}>{todayLabel()}</Text>
            </View>
            <Image source={goldBarImage} style={styles.heroGoldImage} resizeMode="contain" />
          </View>
        </View>

        <View style={styles.statsGrid}>
          <StatCard label="Today's Orders" value={String(todayOrders)} />
          <StatCard label="Total Customers" value={String(dashboard?.total_users ?? 0)} />
          <StatCard
            label="Gold Sold Today"
            value={formatGramsDisplay(dashboard?.today_gold_sold_grams ?? 0)}
          />
          <StatCard
            label="Silver Sold Today"
            value={formatGramsDisplay(dashboard?.today_silver_sold_grams ?? 0)}
          />
        </View>

        <View style={styles.quickCard}>
          <Text style={styles.sectionLabel}>QUICK ACTIONS</Text>
          <View style={styles.quickRow}>
            <QuickAction
              label="Add Gold Rate"
              icon={<GoldBarIcon size={26} color={colors.primaryMaroon} />}
              onPress={() => router.push(ROUTES.adminRates as never)}
            />
            <QuickAction
              label="Add Silver Rate"
              icon={<SilverBarIcon size={26} color={colors.primaryMaroon} />}
              onPress={() => router.push(ROUTES.adminRates as never)}
            />
            <QuickAction
              label="View Orders"
              icon={<ReceiptIcon size={26} color={colors.primaryMaroon} />}
              onPress={() => router.push(ROUTES.adminOrders as never)}
            />
            <QuickAction
              label="View Customers"
              icon={<PeopleIcon size={26} color={colors.primaryMaroon} />}
              onPress={() => router.push(ROUTES.adminCustomers as never)}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>TODAY&apos;S MARKET RATES</Text>
          <View style={styles.ratesCard}>
            <View style={styles.ratesRow}>
              <View style={styles.rateCol}>
                <GoldBarIcon size={16} color={colors.goldDark} />
                <Text style={styles.rateMetalLabel}>GOLD · 24K</Text>
                <Text style={styles.ratePrice}>
                  {goldRate ? formatRateInr(goldRate.price_per_gram) : '—'}
                </Text>
                {goldRate?.created_at ? (
                  <Text style={styles.rateUpdated}>Updated {formatDateTime(goldRate.created_at)}</Text>
                ) : null}
              </View>
              <View style={styles.rateDivider} />
              <View style={styles.rateCol}>
                <SilverBarIcon size={16} color={colors.grey} />
                <Text style={styles.rateMetalLabel}>SILVER · 999</Text>
                <Text style={styles.ratePrice}>
                  {silverRate ? formatRateInr(silverRate.price_per_gram) : '—'}
                </Text>
                {silverRate?.created_at ? (
                  <Text style={styles.rateUpdated}>
                    Updated {formatDateTime(silverRate.created_at)}
                  </Text>
                ) : null}
              </View>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.recentTitle}>Recent Orders</Text>
          <Pressable onPress={() => router.push(ROUTES.adminOrders as never)} hitSlop={8}>
            <Text style={styles.viewAll}>View All →</Text>
          </Pressable>
        </View>

        {(dashboard?.recent_orders ?? []).length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No orders yet</Text>
          </View>
        ) : (
          (dashboard?.recent_orders ?? []).map((order) => (
            <AdminOrderCard
              key={order.id}
              order={order}
              onPress={() => router.push(ROUTES.adminOrderDetail(order.id) as never)}
            />
          ))
        )}
      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heroCard: {
    borderRadius: 26,
    overflow: 'hidden',
    minHeight: 130,
    marginBottom: homeCardGap,
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.28)',
    ...luxuryShadow,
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
    minHeight: 130,
  },
  heroTextBlock: { flex: 1, minWidth: 0 },
  heroWelcome: { fontSize: 13, color: colors.greyMuted, marginBottom: 2 },
  heroName: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.darkText,
    letterSpacing: -0.3,
  },
  heroDate: { fontSize: 12, color: colors.goldDark, marginTop: 6, fontWeight: '600' },
  heroGoldImage: { width: 80, height: 76, flexShrink: 0 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: homeCardGap,
  },
  statCard: {
    width: '47.5%',
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 14,
    ...cardShadow,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.greyMuted,
    letterSpacing: 0.3,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primaryMaroon,
  },
  quickCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: homeCardGap,
    ...cardShadow,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.greyMuted,
    letterSpacing: 0.8,
    marginBottom: 16,
  },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between' },
  quickItem: { flex: 1, alignItems: 'center', gap: 8 },
  quickLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.darkText,
    textAlign: 'center',
  },
  section: { marginBottom: homeCardGap },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.greyMuted,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  ratesCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    ...cardShadow,
  },
  ratesRow: { flexDirection: 'row', alignItems: 'stretch' },
  rateCol: { flex: 1, paddingHorizontal: 8 },
  rateDivider: { width: 1, backgroundColor: colors.border },
  rateMetalLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: colors.greyMuted,
    marginTop: 6,
    marginBottom: 4,
  },
  ratePrice: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primaryMaroon,
  },
  rateUpdated: { fontSize: 10, color: colors.greyMuted, marginTop: 4 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    minHeight: 28,
  },
  recentTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.darkText,
    flex: 1,
  },
  viewAll: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primaryMaroon,
    paddingLeft: 8,
  },
  emptyCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    ...cardShadow,
  },
  emptyText: { fontSize: 13, color: colors.greyMuted },
});
