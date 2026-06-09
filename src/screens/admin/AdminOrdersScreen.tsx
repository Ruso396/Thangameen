import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AdminOrderCard from '@/src/components/admin/AdminOrderCard';
import { getBottomNavHeight } from '@/src/components/BottomNavigation';
import ScreenLayout from '@/src/components/ScreenLayout';
import { ROUTES } from '@/src/constants/routes';
import { colors } from '@/src/constants/theme';
import { getAuthToken } from '@/src/services/apiClient';
import { getAdminTransactions } from '@/src/services/adminApi';
import type { AdminOrder } from '@/src/types/admin';

const SCREEN_BG = '#FAFAFA';

type TypeFilter = 'all' | 'gold' | 'silver';
type PeriodFilter = 'all' | 'today' | 'week' | 'month';

const TYPE_TABS: { key: TypeFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'gold', label: 'Gold' },
  { key: 'silver', label: 'Silver' },
];

const PERIOD_TABS: { key: PeriodFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
];

function isWithinPeriod(dateStr: string, period: PeriodFilter): boolean {
  if (period === 'all') return true;
  const date = new Date(dateStr.includes('T') ? dateStr : dateStr.replace(' ', 'T'));
  const now = new Date();
  if (period === 'today') return date.toDateString() === now.toDateString();
  if (period === 'week') {
    const weekAgo = new Date(now);
    weekAgo.setDate(now.getDate() - 7);
    return date >= weekAgo;
  }
  if (period === 'month') {
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }
  return true;
}

function FilterTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { key: T; label: string }[];
  active: T;
  onChange: (key: T) => void;
}) {
  const [segmentWidth, setSegmentWidth] = useState(0);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const activeIndex = tabs.findIndex((tab) => tab.key === active);

  const handleLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    if (width > 0) {
      setSegmentWidth((width - 6) / tabs.length);
    }
  };

  useEffect(() => {
    if (segmentWidth > 0) {
      Animated.spring(slideAnim, {
        toValue: activeIndex * segmentWidth,
        useNativeDriver: true,
        friction: 8,
        tension: 80,
      }).start();
    }
  }, [activeIndex, segmentWidth, slideAnim]);

  return (
    <View style={styles.filterTabsWrap} onLayout={handleLayout}>
      {segmentWidth > 0 ? (
        <Animated.View
          style={[
            styles.filterTabIndicator,
            { width: segmentWidth, transform: [{ translateX: slideAnim }] },
          ]}
        />
      ) : null}
      {tabs.map((tab) => {
        const isActive = active === tab.key;
        return (
          <Pressable key={tab.key} style={styles.filterTab} onPress={() => onChange(tab.key)}>
            <Text style={[styles.filterTabText, isActive && styles.filterTabTextActive]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function AdminOrdersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');

  const loadOrders = useCallback(async () => {
    if (!getAuthToken()) return;
    setLoading(true);
    try {
      const res = await getAdminTransactions(200);
      setOrders((res.data as { transactions?: AdminOrder[] })?.transactions ?? []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  const filtered = useMemo(
    () =>
      orders.filter((o) => {
        const typeOk = typeFilter === 'all' || o.type === typeFilter;
        const periodOk = isWithinPeriod(o.created_at, periodFilter);
        return typeOk && periodOk;
      }),
    [orders, typeFilter, periodFilter]
  );

  const scrollBottomPad = getBottomNavHeight(insets.bottom) + 24;

  return (
    <ScreenLayout headerSubtitle="Shop Owner">
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Orders</Text>
          <View style={styles.pageAccent} />
        </View>

        <FilterTabs tabs={TYPE_TABS} active={typeFilter} onChange={setTypeFilter} />
        <View style={styles.filterGap} />
        <FilterTabs tabs={PERIOD_TABS} active={periodFilter} onChange={setPeriodFilter} />

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.primaryMaroon} size="large" />
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No orders match your filters</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {filtered.map((order) => (
              <AdminOrderCard
                key={order.id}
                order={order}
                onPress={() => router.push(ROUTES.adminOrderDetail(order.id) as never)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: SCREEN_BG },
  scrollContent: { paddingHorizontal: 16, paddingTop: 14 },
  pageHeader: { marginBottom: 16 },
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
  filterTabsWrap: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterTabIndicator: {
    position: 'absolute',
    top: 3,
    left: 3,
    bottom: 3,
    backgroundColor: colors.primaryMaroon,
    borderRadius: 11,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.greyMuted,
  },
  filterTabTextActive: {
    color: colors.white,
    fontWeight: '700',
  },
  filterGap: { height: 10 },
  loading: { minHeight: 160, alignItems: 'center', justifyContent: 'center' },
  empty: {
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 32,
    alignItems: 'center',
    marginTop: 8,
  },
  emptyText: { fontSize: 14, color: colors.greyMuted },
  list: { marginTop: 8 },
});
