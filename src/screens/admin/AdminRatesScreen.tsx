import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import RateUpdateModal from '@/src/components/admin/RateUpdateModal';
import { getBottomNavHeight } from '@/src/components/BottomNavigation';
import ScreenLayout from '@/src/components/ScreenLayout';
import GoldBarIcon from '@/src/components/svg/GoldBarIcon';
import SilverBarIcon from '@/src/components/svg/SilverBarIcon';
import { cardShadow, colors, homeCardGap } from '@/src/constants/theme';
import { getAuthToken } from '@/src/services/apiClient';
import {
  getAdminDashboard,
  getAdminRateHistory,
  updateGoldRates,
  updateSilverRate,
} from '@/src/services/adminApi';
import type { RateHistoryEntry } from '@/src/types/admin';
import { formatDateTime, formatRateInr, formatRateNumber } from '@/src/utils/format';

const luxuryShadow = {
  shadowColor: '#1A1A1A',
  shadowOpacity: 0.06,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

export default function AdminRatesScreen() {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editMetal, setEditMetal] = useState<'gold' | 'silver' | 'both'>('both');
  // Server truth (shown on cards + used to open modal inputs)
  const [goldRate, setGoldRate] = useState('');
  const [silverRate, setSilverRate] = useState('');
  // Modal inputs (editable only; isolated from server truth)
  const [goldRateInput, setGoldRateInput] = useState('');
  const [silverRateInput, setSilverRateInput] = useState('');
  const [goldUpdated, setGoldUpdated] = useState<string | undefined>();
  const [silverUpdated, setSilverUpdated] = useState<string | undefined>();
  const [goldHistory, setGoldHistory] = useState<RateHistoryEntry[]>([]);
  const [silverHistory, setSilverHistory] = useState<RateHistoryEntry[]>([]);

  const loadRates = useCallback(async () => {
    if (!getAuthToken()) return;
    setLoading(true);
    try {
      const [dashRes, histRes] = await Promise.all([getAdminDashboard(), getAdminRateHistory()]);
      const dash = dashRes.data as {
        today_gold_rates?: { carat: string; price_per_gram: string; created_at?: string }[];
        today_silver_rate?: { price_per_gram: string; created_at?: string };
      };
      const gold24 = dash?.today_gold_rates?.find((r) => r.carat === '24');
      const nextGold =
        gold24?.price_per_gram !== undefined && gold24?.price_per_gram !== null
          ? formatRateNumber(gold24.price_per_gram)
          : '';
      const nextSilver =
        dash?.today_silver_rate?.price_per_gram !== undefined &&
        dash?.today_silver_rate?.price_per_gram !== null
          ? formatRateNumber(dash.today_silver_rate.price_per_gram)
          : '';

      setGoldRate(nextGold);
      setSilverRate(nextSilver);
      setGoldUpdated(gold24?.created_at);
      setSilverUpdated(dash?.today_silver_rate?.created_at);

      const hist = histRes.data as { gold?: RateHistoryEntry[]; silver?: RateHistoryEntry[] };
      setGoldHistory(hist?.gold ?? []);
      setSilverHistory(hist?.silver ?? []);
    } catch {
      setGoldHistory([]);
      setSilverHistory([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadRates();
    }, [loadRates])
  );

  const openEdit = (metal: 'gold' | 'silver' | 'both') => {
    setEditMetal(metal);
    // Always load clean server truth into the modal to avoid cross-edit confusion.
    setGoldRateInput(goldRate);
    setSilverRateInput(silverRate);
    setModalVisible(true);
  };

  const handleSave = async () => {
    const goldNum = Number(goldRateInput);
    const silverNum = Number(silverRateInput);

    const nextGold =
      goldRateInput !== '' ? formatRateNumber(goldRateInput) : '';
    const nextSilver =
      silverRateInput !== '' ? formatRateNumber(silverRateInput) : '';

    if (editMetal === 'gold' || editMetal === 'both') {
      if (Number.isNaN(goldNum) || goldNum <= 0) {
        Alert.alert('Validation', 'Enter gold rate');
        return;
      }
    }
    if (editMetal === 'silver' || editMetal === 'both') {
      if (Number.isNaN(silverNum) || silverNum <= 0) {
        Alert.alert('Validation', 'Enter silver rate');
        return;
      }
    }

    if ((editMetal === 'gold' || editMetal === 'both') && !nextGold) {
      Alert.alert('Validation', 'Enter gold rate');
      return;
    }
    if ((editMetal === 'silver' || editMetal === 'both') && !nextSilver) {
      Alert.alert('Validation', 'Enter silver rate');
      return;
    }

    setSaving(true);
    try {
      if (editMetal === 'gold' || editMetal === 'both') {
        await updateGoldRates([
          { carat: '22', price_per_gram: nextGold },
          { carat: '24', price_per_gram: nextGold },
          { carat: '18', price_per_gram: nextGold },
        ]);
      }
      if (editMetal === 'silver' || editMetal === 'both') {
        await updateSilverRate(nextSilver);
      }
      Alert.alert('Success', 'Rates updated successfully');
      setModalVisible(false);
      loadRates();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const scrollBottomPad = getBottomNavHeight(insets.bottom) + 24;
  const combinedHistory = [
    ...goldHistory.map((h) => ({ ...h, metal: 'Gold' as const })),
    ...silverHistory.map((h) => ({ ...h, metal: 'Silver' as const })),
  ]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 12);

  return (
    <ScreenLayout headerSubtitle="Shop Owner">
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: scrollBottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Gold & Silver Rates</Text>
          <View style={styles.pageAccent} />
        </View>

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.primaryMaroon} size="large" />
          </View>
        ) : (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>TODAY&apos;S MARKET RATES</Text>
              <View style={styles.ratesCard}>
                <View style={styles.rateBlock}>
                  <View style={styles.rateHeader}>
                    <GoldBarIcon size={16} color={colors.goldDark} />
                    <Text style={styles.rateMetalLabel}>GOLD · 24K · 999.9</Text>
                  </View>
                  <Text style={styles.ratePrice}>
                    {goldRate ? formatRateInr(goldRate) : '—'}
                    <Text style={styles.perGram}> /gram</Text>
                  </Text>
                  {goldUpdated ? (
                    <Text style={styles.rateUpdated}>Last updated {formatDateTime(goldUpdated)}</Text>
                  ) : null}
                  <Pressable style={styles.editBtn} onPress={() => openEdit('gold')}>
                    <Text style={styles.editBtnText}>Edit Gold Rate</Text>
                  </Pressable>
                </View>

                <View style={styles.rateDivider} />

                <View style={styles.rateBlock}>
                  <View style={styles.rateHeader}>
                    <SilverBarIcon size={16} color={colors.grey} />
                    <Text style={styles.rateMetalLabel}>SILVER · 999</Text>
                  </View>
                  <Text style={styles.ratePrice}>
                    {silverRate ? formatRateInr(silverRate) : '—'}
                    <Text style={styles.perGram}> /gram</Text>
                  </Text>
                  {silverUpdated ? (
                    <Text style={styles.rateUpdated}>
                      Last updated {formatDateTime(silverUpdated)}
                    </Text>
                  ) : null}
                  <Pressable style={[styles.editBtn, styles.editBtnOutline]} onPress={() => openEdit('silver')}>
                    <Text style={styles.editBtnTextOutline}>Edit Silver Rate</Text>
                  </Pressable>
                </View>
              </View>
            </View>

            <Text style={styles.historyTitle}>Rate History</Text>
            {combinedHistory.length === 0 ? (
              <View style={styles.emptyHistory}>
                <Text style={styles.emptyText}>No rate changes recorded yet</Text>
              </View>
            ) : (
              combinedHistory.map((entry, idx) => (
                <View key={`${entry.metal}-${idx}`} style={styles.historyCard}>
                  <View style={styles.historyTop}>
                    <Text style={styles.historyMetal}>{entry.metal}</Text>
                    <Text style={styles.historyDate}>{formatDateTime(entry.created_at)}</Text>
                  </View>
                  <View style={styles.historyRates}>
                    <View style={styles.historyCol}>
                      <Text style={styles.historyLabel}>Previous</Text>
                      <Text style={styles.historyOld}>{formatRateInr(entry.previous_rate)}</Text>
                    </View>
                    <Text style={styles.historyArrow}>→</Text>
                    <View style={styles.historyCol}>
                      <Text style={styles.historyLabel}>New Rate</Text>
                      <Text style={styles.historyNew}>{formatRateInr(entry.new_rate)}</Text>
                    </View>
                  </View>
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>

      <RateUpdateModal
        visible={modalVisible}
        goldRate={goldRateInput}
        silverRate={silverRateInput}
        saving={saving}
        onChangeGold={setGoldRateInput}
        onChangeSilver={setSilverRateInput}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
      />
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 12 },
  pageHeader: { marginBottom: homeCardGap },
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
  loading: { minHeight: 200, alignItems: 'center', justifyContent: 'center' },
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
    padding: 16,
    ...cardShadow,
  },
  rateBlock: { paddingVertical: 8 },
  rateHeader: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 8 },
  rateMetalLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: colors.greyMuted,
    letterSpacing: 0.3,
  },
  ratePrice: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primaryMaroon,
    lineHeight: 28,
  },
  perGram: { fontSize: 11, fontWeight: '400', color: colors.greyMuted },
  rateUpdated: { fontSize: 10, color: colors.greyMuted, marginTop: 6, marginBottom: 12 },
  rateDivider: { height: 1, backgroundColor: colors.border, marginVertical: 8 },
  editBtn: {
    height: 45,
    borderRadius: 12,
    backgroundColor: colors.primaryMaroon,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtnOutline: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.primaryMaroon,
  },
  editBtnText: { fontSize: 15, fontWeight: '600', color: colors.white },
  editBtnTextOutline: { fontSize: 15, fontWeight: '600', color: colors.primaryMaroon },
  historyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.darkText,
    marginBottom: 14,
  },
  emptyHistory: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    ...cardShadow,
  },
  emptyText: { fontSize: 13, color: colors.greyMuted },
  historyCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: homeCardGap,
    borderWidth: 1,
    borderColor: colors.border,
    ...luxuryShadow,
  },
  historyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  historyMetal: { fontSize: 13, fontWeight: '700', color: colors.darkText },
  historyDate: { fontSize: 11, color: colors.greyMuted },
  historyRates: { flexDirection: 'row', alignItems: 'center' },
  historyCol: { flex: 1 },
  historyLabel: { fontSize: 10, fontWeight: '600', color: colors.greyMuted, marginBottom: 2 },
  historyOld: { fontSize: 15, fontWeight: '600', color: colors.grey },
  historyArrow: { fontSize: 18, color: colors.goldDark, marginHorizontal: 8, fontWeight: '700' },
  historyNew: { fontSize: 15, fontWeight: '800', color: colors.primaryMaroon },
});
