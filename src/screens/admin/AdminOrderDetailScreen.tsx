import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import ScreenLayout from '@/src/components/ScreenLayout';
import CalendarIcon from '@/src/components/svg/CalendarIcon';
import CheckCircleIcon from '@/src/components/svg/CheckCircleIcon';
import DocumentIcon from '@/src/components/svg/DocumentIcon';
import ProfileIcon from '@/src/components/svg/ProfileIcon';
import RupeeIcon from '@/src/components/svg/RupeeIcon';
import { ROUTES } from '@/src/constants/routes';
import { colors } from '@/src/constants/theme';
import { getAuthToken } from '@/src/services/apiClient';
import { getAdminTransactions } from '@/src/services/adminApi';
import type { AdminOrder } from '@/src/types/admin';
import { formatDateTime, formatGramsDisplay, formatInr, formatInrWhole } from '@/src/utils/format';

import goldBarImage from '../../../assets/images/goldbar.png';
import silverBarImage from '../../../assets/images/silverbar.png';

const SCREEN_BG = '#FAFAFA';
const ICON_TINT = 'rgba(139,30,45,0.08)';
const SUCCESS_GREEN = '#2FA84F';

const luxuryShadow = {
  shadowColor: '#1A1A1A',
  shadowOpacity: 0.06,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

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

function DetailRow({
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

export default function AdminOrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [history, setHistory] = useState<AdminOrder[]>([]);

  const loadOrder = useCallback(async () => {
    if (!getAuthToken() || !id) return;
    setLoading(true);
    try {
      const res = await getAdminTransactions(200);
      const all = (res.data as { transactions?: AdminOrder[] })?.transactions ?? [];
      const found = all.find((t) => String(t.id) === String(id)) ?? null;
      setOrder(found);
      if (found) {
        setHistory(all.filter((t) => t.user_id === found.user_id).slice(0, 10));
      }
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  if (loading) {
    return (
      <ScreenLayout headerSubtitle="Shop Owner" includeBottomNavPadding={false}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primaryMaroon} size="large" />
        </View>
      </ScreenLayout>
    );
  }

  if (!order) {
    return (
      <ScreenLayout headerSubtitle="Shop Owner" includeBottomNavPadding={false}>
        <View style={styles.center}>
          <Text style={styles.notFound}>Order not found</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.backLink}>Go back</Text>
          </Pressable>
        </View>
      </ScreenLayout>
    );
  }

  const isGold = order.type === 'gold';

  return (
    <ScreenLayout headerSubtitle="Shop Owner" includeBottomNavPadding={false}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back to Orders</Text>
        </Pressable>

        <View style={styles.heroCard}>
          <Image
            source={isGold ? goldBarImage : silverBarImage}
            style={styles.heroImage}
            resizeMode="contain"
          />
          <Text style={styles.heroType}>{isGold ? 'Gold Investment' : 'Silver Investment'}</Text>
          <Text style={styles.heroAmount}>{formatInr(order.amount)}</Text>
          <Text style={styles.heroGrams}>{formatGramsDisplay(order.grams)}</Text>
          <View style={styles.statusRow}>
            <CheckCircleIcon size={16} color={SUCCESS_GREEN} />
            <Text style={styles.statusText}>{order.status ?? 'completed'}</Text>
          </View>
        </View>

        <View style={styles.sectionTitleWrap}>
          <Text style={styles.sectionTitle}>
            <Text style={styles.sectionTitleAccent}>Customer</Text> Information
          </Text>
          <View style={styles.sectionAccent} />
        </View>

        <View style={styles.detailsCard}>
          <DetailRow
            icon={<ProfileIcon size={22} color={colors.primaryMaroon} />}
            label="Name"
            value={order.user_name}
            showDivider
          />
          <DetailRow
            icon={<PhoneIcon size={20} color={colors.primaryMaroon} />}
            label="Phone"
            value={order.user_mobile ?? '—'}
            showDivider
          />
          {order.user_email ? (
            <DetailRow
              icon={<DocumentIcon size={22} color={colors.primaryMaroon} />}
              label="Email"
              value={order.user_email}
            />
          ) : null}
        </View>

        <View style={styles.sectionTitleWrap}>
          <Text style={styles.sectionTitle}>
            <Text style={styles.sectionTitleAccent}>Investment</Text> Details
          </Text>
          <View style={styles.sectionAccent} />
        </View>

        <View style={styles.detailsCard}>
          <DetailRow
            icon={<DocumentIcon size={22} color={colors.primaryMaroon} />}
            label="Order ID"
            value={`#${order.id}`}
            showDivider
          />
          <DetailRow
            icon={<CheckCircleIcon size={22} color={colors.primaryMaroon} />}
            label="Grams Purchased"
            value={formatGramsDisplay(order.grams)}
            showDivider
          />
          <DetailRow
            icon={<RupeeIcon size={22} color={colors.primaryMaroon} />}
            label="Rate / gram"
            value={formatInrWhole(order.rate)}
            showDivider
          />
          <DetailRow
            icon={<CalendarIcon size={22} color={colors.primaryMaroon} />}
            label="Date & Time"
            value={formatDateTime(order.created_at)}
          />
        </View>

        {history.length > 1 ? (
          <>
            <View style={styles.sectionTitleWrap}>
              <Text style={styles.sectionTitle}>
                <Text style={styles.sectionTitleAccent}>Purchase</Text> History
              </Text>
              <View style={styles.sectionAccent} />
            </View>
            <View style={styles.detailsCard}>
              {history.map((tx, index) => (
                <Pressable
                  key={tx.id}
                  style={[styles.historyRow, index < history.length - 1 && styles.detailRowDivider]}
                  onPress={() => router.push(ROUTES.adminOrderDetail(tx.id) as never)}
                >
                  <Text style={styles.historyType}>
                    {tx.type === 'gold' ? 'Gold' : 'Silver'} · {formatInr(tx.amount)}
                  </Text>
                  <Text style={styles.historyDate}>{formatDateTime(tx.created_at)}</Text>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}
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
    backgroundColor: colors.white,
    borderRadius: 26,
    padding: 20,
    alignItems: 'center',
    marginBottom: 22,
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.28)',
    ...luxuryShadow,
  },
  heroImage: { width: 72, height: 72, marginBottom: 12 },
  heroType: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.greyMuted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  heroAmount: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primaryMaroon,
    marginTop: 8,
  },
  heroGrams: { fontSize: 16, fontWeight: '600', color: colors.grey, marginTop: 4 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    color: SUCCESS_GREEN,
    textTransform: 'capitalize',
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
  },
  detailTextBlock: { flex: 1, minWidth: 0 },
  detailLabel: { fontSize: 12, color: colors.greyMuted, marginBottom: 3 },
  detailValue: { fontSize: 16, fontWeight: '700', color: colors.darkText },
  historyRow: { paddingVertical: 14, paddingHorizontal: 14 },
  historyType: { fontSize: 15, fontWeight: '700', color: colors.darkText },
  historyDate: { fontSize: 12, color: colors.greyMuted, marginTop: 4 },
});
