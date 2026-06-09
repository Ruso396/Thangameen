import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getBottomNavHeight } from '@/src/components/BottomNavigation';
import ScreenLayout from '@/src/components/ScreenLayout';
import ChevronRightIcon from '@/src/components/svg/ChevronRightIcon';
import FilledUserAvatarIcon from '@/src/components/svg/FilledUserAvatarIcon';
import { ROUTES } from '@/src/constants/routes';
import { cardShadow, colors } from '@/src/constants/theme';
import { getAuthToken } from '@/src/services/apiClient';
import { getAdminUsers } from '@/src/services/adminApi';
import type { AdminCustomer } from '@/src/types/admin';
import { formatGramsDisplay, formatInr } from '@/src/utils/format';

const SCREEN_BG = '#FAFAFA';
const ICON_TINT = 'rgba(139,30,45,0.08)';

const luxuryShadow = {
  shadowColor: '#1A1A1A',
  shadowOpacity: 0.06,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

export default function AdminCustomersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [search, setSearch] = useState('');

  const loadCustomers = useCallback(async () => {
    if (!getAuthToken()) return;
    setLoading(true);
    try {
      const res = await getAdminUsers(200);
      setCustomers((res.data as { users?: AdminCustomer[] })?.users ?? []);
    } catch {
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadCustomers();
    }, [loadCustomers])
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.mobile.includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const scrollBottomPad = getBottomNavHeight(insets.bottom) + 24;

  return (
    <ScreenLayout headerSubtitle="Shop Owner">
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Customers</Text>
          <View style={styles.pageAccent} />
        </View>

        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search by name or mobile..."
          placeholderTextColor={colors.greyLight}
        />

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.primaryMaroon} size="large" />
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No customers found</Text>
          </View>
        ) : (
          filtered.map((customer) => (
            <Pressable
              key={customer.id}
              style={styles.card}
              onPress={() => router.push(ROUTES.adminCustomerDetail(customer.id) as never)}
            >
              <View style={styles.cardTop}>
                <View style={styles.avatar}>
                  <FilledUserAvatarIcon size={22} color={colors.primaryMaroon} />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.name}>{customer.name}</Text>
                  <Text style={styles.mobile}>{customer.mobile}</Text>
                </View>
                <ChevronRightIcon size={18} color={colors.primaryMaroon} />
              </View>
              <View style={styles.statsRow}>
                <View style={styles.stat}>
                  <Text style={styles.statLabel}>Investment</Text>
                  <Text style={styles.statValue}>{formatInr(customer.total_invested)}</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.stat}>
                  <Text style={styles.statLabel}>Gold</Text>
                  <Text style={styles.statValue}>{formatGramsDisplay(customer.gold_grams)}</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.stat}>
                  <Text style={styles.statLabel}>Silver</Text>
                  <Text style={styles.statValue}>{formatGramsDisplay(customer.silver_grams)}</Text>
                </View>
              </View>
            </Pressable>
          ))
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
  searchInput: {
    height: 48,
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 15,
    fontWeight: '500',
    color: colors.darkText,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
    ...cardShadow,
  },
  loading: { minHeight: 160, alignItems: 'center', justifyContent: 'center' },
  empty: {
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 32,
    alignItems: 'center',
  },
  emptyText: { fontSize: 14, color: colors.greyMuted },
  card: {
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
    ...luxuryShadow,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: ICON_TINT,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardInfo: { flex: 1 },
  name: { fontSize: 16, fontWeight: '700', color: colors.darkText },
  mobile: { fontSize: 13, color: colors.greyMuted, marginTop: 2 },
  statsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
  },
  stat: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, backgroundColor: colors.border },
  statLabel: { fontSize: 10, fontWeight: '600', color: colors.greyMuted, marginBottom: 4 },
  statValue: { fontSize: 12, fontWeight: '700', color: colors.primaryMaroon },
});
