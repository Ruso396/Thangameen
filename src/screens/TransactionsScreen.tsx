import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { getBottomNavHeight } from '@/src/components/BottomNavigation';
import ScreenLayout from '@/src/components/ScreenLayout';
import TransactionCard from '@/src/components/TransactionCard';
import FilterIcon from '@/src/components/svg/FilterIcon';
import GrowthIcon from '@/src/components/svg/GrowthIcon';
import { colors } from '@/src/constants/theme';
import { getAllTransactions, type TransactionRecord } from '@/src/services/transactionsApi';
import { formatInr } from '@/src/utils/format';

import goldBarImage from '../../assets/images/goldbar.png';
import silverBarImage from '../../assets/images/silverbar.png';

const SUCCESS_GREEN = '#2FA84F';
const SECONDARY_MAROON = '#9E102B';
const SCREEN_BG = '#FAFAFA';
const GOLD_TINT_BG = '#FFF7E6';
const SILVER_TINT_BG = '#F5F6F8';

const luxuryShadow = {
  shadowColor: '#1A1A1A',
  shadowOpacity: 0.06,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

type FilterTab = 'all' | 'gold' | 'silver';

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'gold', label: 'Gold' },
  { key: 'silver', label: 'Silver' },
];

function formatSummaryGrams(value: number): string {
  if (Number.isNaN(value) || value === 0) {
    return '0 g';
  }
  const formatted = value.toFixed(4).replace(/\.?0+$/, '');
  return `${formatted} g`;
}

function computeStats(transactions: TransactionRecord[]) {
  let totalInvested = 0;
  let totalGoldGrams = 0;
  let totalSilverGrams = 0;
  let goldCount = 0;
  let silverCount = 0;

  transactions.forEach((tx) => {
    const amount = Number(tx.amount);
    const grams = Number(tx.grams);
    if (!Number.isNaN(amount)) {
      totalInvested += amount;
    }
    if (tx.type === 'gold') {
      goldCount += 1;
      if (!Number.isNaN(grams)) {
        totalGoldGrams += grams;
      }
    } else if (tx.type === 'silver') {
      silverCount += 1;
      if (!Number.isNaN(grams)) {
        totalSilverGrams += grams;
      }
    }
  });

  const totalReturns = totalInvested > 0 ? totalInvested * 0.0762 : 0;

  return {
    totalInvested,
    totalGoldGrams,
    totalSilverGrams,
    goldCount,
    silverCount,
    totalCount: transactions.length,
    totalReturns,
  };
}

function FilterTabs({
  active,
  onChange,
}: {
  active: FilterTab;
  onChange: (tab: FilterTab) => void;
}) {
  const [segmentWidth, setSegmentWidth] = useState(0);
  const slideAnim = useRef(new Animated.Value(0)).current;

  const activeIndex = FILTER_TABS.findIndex((tab) => tab.key === active);

  const handleLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    if (width > 0) {
      setSegmentWidth((width - 6) / FILTER_TABS.length);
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
            {
              width: segmentWidth,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        />
      ) : null}
      {FILTER_TABS.map((tab) => {
        const isActive = active === tab.key;
        return (
          <Pressable
            key={tab.key}
            style={styles.filterTab}
            onPress={() => onChange(tab.key)}
          >
            <Text style={[styles.filterTabText, isActive && styles.filterTabTextActive]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function SummaryCards({ transactions }: { transactions: TransactionRecord[] }) {
  const stats = useMemo(() => computeStats(transactions), [transactions]);

  return (
    <View style={styles.summaryGrid}>
      <View style={[styles.summaryCard, styles.summaryCardInvested]}>
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="investedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={colors.primaryMaroon} />
              <Stop offset="100%" stopColor={SECONDARY_MAROON} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#investedGrad)" rx={20} />
        </Svg>
        <View style={styles.summaryCardContent}>
          <View style={styles.summaryTextBlock}>
            <Text style={styles.summaryLabelLight}>Total Invested</Text>
            <Text style={styles.summaryValueLight}>{formatInr(stats.totalInvested)}</Text>
            <Text style={styles.summaryMetaLight}>
              Across {stats.totalCount} Transaction{stats.totalCount === 1 ? '' : 's'}
            </Text>
          </View>
          <View style={styles.summaryAssetCircleGlass}>
            <Image source={goldBarImage} style={styles.summaryAssetImage} resizeMode="contain" />
          </View>
        </View>
      </View>

      <View style={[styles.summaryCard, styles.summaryCardGold]}>
        <View style={styles.summaryCardContent}>
          <View style={styles.summaryTextBlock}>
            <Text style={styles.summaryLabelDark}>Total Gold</Text>
            <Text style={styles.summaryValueDark}>{formatSummaryGrams(stats.totalGoldGrams)}</Text>
            <Text style={styles.summaryMetaDark}>
              Across {stats.goldCount} Transaction{stats.goldCount === 1 ? '' : 's'}
            </Text>
          </View>
          <View style={styles.summaryAssetCircleGold}>
            <Image source={goldBarImage} style={styles.summaryAssetImage} resizeMode="contain" />
          </View>
        </View>
      </View>

      <View style={[styles.summaryCard, styles.summaryCardSilver]}>
        <View style={styles.summaryCardContent}>
          <View style={styles.summaryTextBlock}>
            <Text style={styles.summaryLabelDark}>Total Silver</Text>
            <Text style={styles.summaryValueDark}>{formatSummaryGrams(stats.totalSilverGrams)}</Text>
            <Text style={styles.summaryMetaDark}>
              Across {stats.silverCount} Transaction{stats.silverCount === 1 ? '' : 's'}
            </Text>
          </View>
          <View style={styles.summaryAssetCircleSilver}>
            <Image source={silverBarImage} style={styles.summaryAssetImage} resizeMode="contain" />
          </View>
        </View>
      </View>

      <View style={[styles.summaryCard, styles.summaryCardReturns]}>
        <View style={styles.summaryCardContent}>
          <View style={styles.summaryTextBlock}>
            <Text style={styles.summaryLabelDark}>Total Returns</Text>
            <Text style={styles.summaryReturnsValue}>+ {formatInr(stats.totalReturns)}</Text>
            <Text style={styles.summaryMetaDark}>Estimated returns</Text>
          </View>
          <View style={styles.summaryGrowthCircle}>
            <GrowthIcon size={22} color={SUCCESS_GREEN} />
          </View>
        </View>
      </View>
    </View>
  );
}

function TransactionsEmptyState() {
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIconOuter}>
        <View style={styles.emptyIconCircle}>
          <Image source={goldBarImage} style={styles.emptyIconImage} resizeMode="contain" />
        </View>
      </View>
      <Text style={styles.emptyTitle}>No Transactions Yet</Text>
      <Text style={styles.emptySubtitle}>
        Your gold and silver investment activity will appear here once you start investing.
      </Text>
    </View>
  );
}

function LoadingState() {
  return (
    <View style={styles.loadingWrap}>
      <ActivityIndicator size="large" color={colors.gold} />
      <Text style={styles.loadingText}>Loading Transactions...</Text>
    </View>
  );
}

/** Scroll padding above tab bar + FAB; ScreenLayout bottom pad is disabled to avoid double gap. */
const SCROLL_END_BREATHING = 32;

export default function TransactionsScreen() {
  const insets = useSafeAreaInsets();
  const scrollBottomPadding = getBottomNavHeight(insets.bottom) + SCROLL_END_BREATHING;
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllTransactions(100);
      setTransactions((res.data as { transactions?: TransactionRecord[] })?.transactions ?? []);
    } catch {
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const filteredTransactions = useMemo(() => {
    if (activeFilter === 'all') {
      return transactions;
    }
    return transactions.filter((tx) => tx.type === activeFilter);
  }, [transactions, activeFilter]);

  if (loading) {
    return (
      <ScreenLayout includeBottomNavPadding={false}>
        <LoadingState />
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout includeBottomNavPadding={false}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: scrollBottomPadding },
        ]}
      >
        <View style={styles.pageHeader}>
          <View style={styles.pageTitleBlock}>
            <Text style={styles.pageTitle}>Transactions</Text>
            <View style={styles.pageAccent} />
            <Text style={styles.pageSubtitle}>Your Gold & Silver Activity</Text>
          </View>
          <Pressable style={styles.filterButton} hitSlop={8}>
            <FilterIcon size={18} color={colors.primaryMaroon} />
            <Text style={styles.filterButtonText}>Filter</Text>
          </Pressable>
        </View>

        {transactions.length > 0 ? (
          <>
            <SummaryCards transactions={transactions} />

            <FilterTabs active={activeFilter} onChange={setActiveFilter} />

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Transactions</Text>
              <Pressable hitSlop={8}>
                <Text style={styles.viewAll}>View All →</Text>
              </Pressable>
            </View>

            {filteredTransactions.length > 0 ? (
              <View style={styles.transactionList}>
                {filteredTransactions.map((tx) => (
                  <TransactionCard key={tx.id} tx={tx} />
                ))}
              </View>
            ) : (
              <View style={styles.filteredEmpty}>
                <Text style={styles.filteredEmptyText}>
                  No {activeFilter === 'gold' ? 'gold' : 'silver'} transactions found.
                </Text>
              </View>
            )}
          </>
        ) : (
          <TransactionsEmptyState />
        )}
      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: SCREEN_BG,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  pageTitleBlock: {
    flex: 1,
    paddingRight: 12,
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
  pageSubtitle: {
    fontSize: 15,
    color: colors.greyMuted,
    marginTop: 6,
    lineHeight: 21,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(139,30,45,0.35)',
    backgroundColor: colors.white,
    ...luxuryShadow,
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primaryMaroon,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 14,
  },
  summaryCard: {
    width: '48%',
    minHeight: 124,
    borderRadius: 20,
    overflow: 'hidden',
    ...luxuryShadow,
  },
  summaryCardInvested: {
    width: '48%',
  },
  summaryCardGold: {
    backgroundColor: GOLD_TINT_BG,
  },
  summaryCardSilver: {
    backgroundColor: SILVER_TINT_BG,
  },
  summaryCardReturns: {
    backgroundColor: colors.white,
  },
  summaryCardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    minHeight: 124,
  },
  summaryTextBlock: {
    flex: 1,
    paddingRight: 6,
  },
  summaryLabelLight: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.92)',
  },
  summaryValueLight: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.white,
    marginTop: 6,
    letterSpacing: -0.2,
  },
  summaryMetaLight: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 4,
  },
  summaryLabelDark: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.greyMuted,
  },
  summaryValueDark: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.darkText,
    marginTop: 6,
  },
  summaryMetaDark: {
    fontSize: 10,
    color: colors.greyLight,
    marginTop: 4,
  },
  summaryReturnsValue: {
    fontSize: 16,
    fontWeight: '800',
    color: SUCCESS_GREEN,
    marginTop: 6,
  },
  summaryAssetCircleGlass: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.38)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryAssetCircleGold: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.65)',
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryAssetCircleSilver: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryAssetImage: {
    width: 36,
    height: 36,
  },
  summaryGrowthCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(47,168,79,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTabsWrap: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 30,
    padding: 3,
    marginBottom: 24,
    position: 'relative',
    ...luxuryShadow,
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  filterTabIndicator: {
    position: 'absolute',
    top: 3,
    left: 3,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryMaroon,
  },
  filterTab: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.darkText,
  },
  filterTabTextActive: {
    color: colors.white,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    marginTop: 2,
    minHeight: 28,
  },
  sectionTitle: {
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
  transactionList: {
    marginTop: 6,
  },
  filteredEmpty: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  filteredEmptyText: {
    fontSize: 14,
    color: colors.greyMuted,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 56,
    paddingHorizontal: 28,
  },
  emptyIconOuter: {
    marginBottom: 24,
    ...luxuryShadow,
    borderRadius: 56,
  },
  emptyIconCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: GOLD_TINT_BG,
    borderWidth: 2,
    borderColor: 'rgba(244,196,48,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconImage: {
    width: 64,
    height: 64,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primaryMaroon,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  emptySubtitle: {
    fontSize: 15,
    color: colors.greyMuted,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 24,
    maxWidth: 280,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  loadingText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primaryMaroon,
    marginTop: 14,
  },
});
