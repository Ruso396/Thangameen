import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import AdminOrderCard from '@/src/components/admin/AdminOrderCard';
import ScreenLayout from '@/src/components/ScreenLayout';
import CalendarIcon from '@/src/components/svg/CalendarIcon';
import DocumentIcon from '@/src/components/svg/DocumentIcon';
import FilledUserAvatarIcon from '@/src/components/svg/FilledUserAvatarIcon';
import ProfileIcon from '@/src/components/svg/ProfileIcon';
import ShieldCheckIcon from '@/src/components/svg/ShieldCheckIcon';
import { ROUTES } from '@/src/constants/routes';
import { colors } from '@/src/constants/theme';
import { getAuthToken } from '@/src/services/apiClient';
import { getAdminUserTransactions, getAdminUsers } from '@/src/services/adminApi';
import type { AdminCustomer } from '@/src/types/admin';
import type { AdminOrder } from '@/src/types/admin';
import { formatDateTime, formatGramsDisplay, formatInr } from '@/src/utils/format';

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
    <View style={[styles.detailRow, showDivider && styles.detailRowDivider]}>
      <View style={styles.detailIconCircle}>{icon}</View>
      <View style={styles.detailTextBlock}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue} numberOfLines={2}>
          {value}
        </Text>
      </View>
    </View>
  );
}

export default function AdminCustomerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState<AdminCustomer | null>(null);
  const [transactions, setTransactions] = useState<AdminOrder[]>([]);

  const loadCustomer = useCallback(async () => {
    if (!getAuthToken() || !id) return;
    setLoading(true);
    try {
      const [usersRes, txRes] = await Promise.all([
        getAdminUsers(200),
        getAdminUserTransactions(Number(id)),
      ]);
      const users = (usersRes.data as { users?: AdminCustomer[] })?.users ?? [];
      setCustomer(users.find((u) => String(u.id) === String(id)) ?? null);
      setTransactions((txRes.data as { transactions?: AdminOrder[] })?.transactions ?? []);
    } catch {
      setCustomer(null);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadCustomer();
  }, [loadCustomer]);

  if (loading) {
    return (
      <ScreenLayout headerSubtitle="Shop Owner" includeBottomNavPadding={false}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primaryMaroon} size="large" />
        </View>
      </ScreenLayout>
    );
  }

  if (!customer) {
    return (
      <ScreenLayout headerSubtitle="Shop Owner" includeBottomNavPadding={false}>
        <View style={styles.center}>
          <Text style={styles.notFound}>Customer not found</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.backLink}>Go back</Text>
          </Pressable>
        </View>
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout headerSubtitle="Shop Owner" includeBottomNavPadding={false}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back to Customers</Text>
        </Pressable>

        <View style={styles.heroCard}>
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="customerHeroCream" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor={CREAM_START} />
                <Stop offset="100%" stopColor={CREAM_END} />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#customerHeroCream)" rx={26} />
          </Svg>
          <HeroWavePattern />
          <View style={styles.heroGlassOverlay} />
          <View style={styles.heroContent}>
            <View style={styles.avatarOuter}>
              <View style={styles.avatarCircle}>
                <FilledUserAvatarIcon size={40} color={colors.primaryMaroon} />
              </View>
              <View style={styles.avatarShield}>
                <ShieldCheckIcon size={14} color={colors.white} />
              </View>
            </View>
            <View style={styles.heroTextBlock}>
              <Text style={styles.heroWelcome}>Customer</Text>
              <Text style={styles.heroName} numberOfLines={1}>
                {customer.name}
              </Text>
              <Text style={styles.heroMobile}>{customer.mobile}</Text>
            </View>
          </View>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryLabel}>Total Investment</Text>
            <Text style={styles.summaryValue}>{formatInr(customer.total_invested)}</Text>
          </View>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryLabel}>Gold Holdings</Text>
            <Text style={styles.summaryValue}>{formatGramsDisplay(customer.gold_grams)}</Text>
          </View>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryLabel}>Silver Holdings</Text>
            <Text style={styles.summaryValue}>{formatGramsDisplay(customer.silver_grams)}</Text>
          </View>
        </View>

        <View style={styles.sectionTitleWrap}>
          <Text style={styles.sectionTitle}>
            <Text style={styles.sectionTitleAccent}>Profile</Text>
          </Text>
          <View style={styles.sectionAccent} />
        </View>

        <View style={styles.detailsCard}>
          <AccountDetailRow
            icon={<ProfileIcon size={22} color={colors.primaryMaroon} />}
            label="Name"
            value={customer.name}
            showDivider
          />
          <AccountDetailRow
            icon={<PhoneIcon size={20} color={colors.primaryMaroon} />}
            label="Mobile Number"
            value={customer.mobile}
            showDivider
          />
          <AccountDetailRow
            icon={<DocumentIcon size={22} color={colors.primaryMaroon} />}
            label="Email"
            value={customer.email}
            showDivider
          />
          <AccountDetailRow
            icon={<CalendarIcon size={22} color={colors.primaryMaroon} />}
            label="Join Date"
            value={formatDateTime(customer.created_at)}
          />
        </View>

        <View style={styles.sectionTitleWrap}>
          <Text style={styles.sectionTitle}>
            <Text style={styles.sectionTitleAccent}>Transactions</Text>
          </Text>
          <View style={styles.sectionAccent} />
        </View>

        {transactions.length === 0 ? (
          <View style={styles.emptyTx}>
            <Text style={styles.emptyText}>No purchases yet</Text>
          </View>
        ) : (
          transactions.map((tx) => (
            <AdminOrderCard
              key={tx.id}
              order={{ ...tx, user_name: customer.name, user_mobile: customer.mobile }}
              onPress={() => router.push(ROUTES.adminOrderDetail(tx.id) as never)}
            />
          ))
        )}
      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: SCREEN_BG },
  scrollContent: { paddingHorizontal: 16, paddingTop: 14 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  notFound: { fontSize: 16, color: colors.greyMuted },
  backLink: { fontSize: 14, fontWeight: '700', color: colors.primaryMaroon },
  backBtn: { marginBottom: 14 },
  backBtnText: { fontSize: 14, fontWeight: '600', color: colors.primaryMaroon },
  heroCard: {
    borderRadius: 26,
    overflow: 'hidden',
    minHeight: 130,
    marginBottom: 14,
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
  avatarOuter: { marginRight: 12, flexShrink: 0 },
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
  heroTextBlock: { flex: 1, minWidth: 0 },
  heroWelcome: { fontSize: 13, color: colors.greyMuted, marginBottom: 2 },
  heroName: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.darkText,
    letterSpacing: -0.3,
  },
  heroMobile: { fontSize: 14, color: colors.grey, marginTop: 4 },
  summaryRow: { flexDirection: 'row', gap: 8, marginBottom: 22 },
  summaryBox: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...luxuryShadow,
  },
  summaryLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: colors.greyMuted,
    textAlign: 'center',
    marginBottom: 6,
  },
  summaryValue: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primaryMaroon,
    textAlign: 'center',
  },
  sectionTitleWrap: { marginBottom: 14 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.darkText,
    letterSpacing: -0.2,
  },
  sectionTitleAccent: { color: colors.primaryMaroon },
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
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
    marginBottom: 22,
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
  detailTextBlock: { flex: 1, minWidth: 0 },
  detailLabel: { fontSize: 12, color: colors.greyMuted, marginBottom: 3 },
  detailValue: { fontSize: 16, fontWeight: '700', color: colors.darkText },
  emptyTx: {
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 28,
    alignItems: 'center',
    ...luxuryShadow,
  },
  emptyText: { fontSize: 13, color: colors.greyMuted },
});
