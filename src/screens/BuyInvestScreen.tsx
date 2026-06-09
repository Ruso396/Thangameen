import { useFocusEffect, useRouter } from 'expo-router';

import { ROUTES } from '@/src/constants/routes';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { getBottomNavHeight } from '@/src/components/BottomNavigation';
import BuyConfirmModal, { type BuySummary } from '@/src/components/BuyConfirmModal';
import Header from '@/src/components/Header';
import RateTrendIndicator from '@/src/components/RateTrendIndicator';
import { cardShadow, colors } from '@/src/constants/theme';
import { buyGold, getLatestGoldRate } from '@/src/services/goldApi';
import { buySilver, getLatestSilverRate } from '@/src/services/silverApi';
import {
  calculateGramsFromAmount,
  formatGrams,
  formatInr,
} from '@/src/utils/format';
import { parseRateChangePercent } from '@/src/utils/rateTrend';

import goldBarImage from '../../assets/images/goldbar.png';
import quantityImage from '../../assets/images/quantity.png';
import silverBarImage from '../../assets/images/silverbar.png';

type AssetTab = 'gold' | 'silver';

const QUICK_AMOUNTS = ['100', '500', '1000', '5000'];
const GOLD_CARAT = '24';
const SCREEN_BG = '#FFF9EE';
const SECONDARY_MAROON = '#9E102B';
const SUCCESS_GREEN = '#2FA84F';
const RESULT_CREAM = '#FFF7E6';

const luxuryShadow = {
  shadowColor: '#1A1A1A',
  shadowOpacity: 0.06,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

type Props = {
  initialAsset?: AssetTab;
};

type GoldRateData = {
  available: boolean;
  price_per_gram?: string;
  purity_label?: string;
  change_percent?: string | null;
};

type SilverRateData = {
  available: boolean;
  price_per_gram?: string;
  purity_label?: string;
  change_percent?: string | null;
};

function MaroonTabGradient({ borderRadius }: { borderRadius: number }) {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id="tabMaroonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={colors.primaryMaroon} />
          <Stop offset="100%" stopColor={SECONDARY_MAROON} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#tabMaroonGrad)" rx={borderRadius} />
    </Svg>
  );
}

function formatReceiveGrams(grams: string): string {
  const num = Number(grams);
  if (Number.isNaN(num) || num === 0) {
    return '0 g';
  }
  const formatted = num.toFixed(4).replace(/\.?0+$/, '');
  return `${formatted} g`;
}

export default function BuyInvestScreen({ initialAsset = 'gold' }: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottomPadding = getBottomNavHeight(insets.bottom) + 16;

  const [tab, setTab] = useState<AssetTab>(initialAsset);
  const [amount, setAmount] = useState('');
  const [loadingRates, setLoadingRates] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);

  const [goldRate, setGoldRate] = useState<GoldRateData | null>(null);
  const [silverRate, setSilverRate] = useState<SilverRateData | null>(null);

  const loadRates = useCallback(async () => {
    setLoadingRates(true);
    try {
      const [goldRes, silverRes] = await Promise.all([
        getLatestGoldRate(GOLD_CARAT),
        getLatestSilverRate(),
      ]);
      setGoldRate((goldRes.data as GoldRateData) ?? { available: false });
      setSilverRate((silverRes.data as SilverRateData) ?? { available: false });
    } catch {
      setGoldRate({ available: false });
      setSilverRate({ available: false });
    } finally {
      setLoadingRates(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setTab(initialAsset);
      loadRates();
    }, [initialAsset, loadRates])
  );

  const isGold = tab === 'gold';
  const rateAvailable = isGold ? goldRate?.available : silverRate?.available;
  const ratePerGram = isGold
    ? goldRate?.price_per_gram ?? '0'
    : silverRate?.price_per_gram ?? '0';
  const purityLabel = isGold
    ? goldRate?.purity_label ?? '24K • 999.0'
    : silverRate?.purity_label ?? 'Silver • 999';
  const rateChange = parseRateChangePercent(
    isGold ? goldRate?.change_percent : silverRate?.change_percent
  );

  const grams = useMemo(() => {
    if (!rateAvailable || !amount) {
      return '0';
    }
    return calculateGramsFromAmount(amount, ratePerGram);
  }, [amount, ratePerGram, rateAvailable]);

  const canBuy =
    rateAvailable &&
    Number(amount) > 0 &&
    Number(ratePerGram) > 0 &&
    Number(grams) > 0 &&
    !purchasing;

  const emptyMessage = isGold ? 'No Gold Rate Available' : 'No Silver Rate Available';
  const assetBarImage = isGold ? goldBarImage : silverBarImage;
  const buyingPriceLabel = `Buying Price (${purityLabel})`;

  const handleBuyPress = () => {
    if (!canBuy) {
      return;
    }
    setConfirmVisible(true);
  };

  const summary: BuySummary | null = canBuy
    ? {
        asset: tab,
        amount,
        rate: ratePerGram,
        grams,
        purityLabel,
      }
    : null;

  const handleConfirmPurchase = async () => {
    if (!summary) {
      return;
    }

    setPurchasing(true);
    try {
      const res =
        summary.asset === 'gold'
          ? await buyGold({ amount: summary.amount, carat: GOLD_CARAT })
          : await buySilver({ amount: summary.amount });

      if (!res.success) {
        Alert.alert('Purchase Failed', res.message ?? 'Unable to complete purchase');
        return;
      }

      const data = res.data as { transaction_id?: number; grams_display?: string };
      setConfirmVisible(false);
      setAmount('');
      Alert.alert(
        'Purchase Successful',
        `Your ${summary.asset} investment is complete.\nTransaction #${data.transaction_id ?? ''}\n${data.grams_display ?? formatGrams(summary.grams, 8)}`,
        [
          { text: 'View Transactions', onPress: () => router.push(ROUTES.userTransactions as never) },
          { text: 'OK' },
        ]
      );
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Purchase failed');
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryMaroon} />
      <Header />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.scroll, { paddingBottom: bottomPadding }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.pageTitleBlock}>
            <Text style={styles.pageTitle}>
              Invest in <Text style={styles.pageTitleGold}>Gold</Text> & Silver
            </Text>
            <Text style={styles.pageSubtitle}>Start Building Your Wealth</Text>
          </View>

          <View style={styles.tabs}>
            <Pressable
              style={[styles.tab, isGold && styles.tabActiveShell]}
              onPress={() => setTab('gold')}
            >
              {isGold ? <MaroonTabGradient borderRadius={14} /> : null}
              <View style={styles.tabInner}>
                <Image source={goldBarImage} style={styles.tabAssetIcon} resizeMode="contain" />
                <Text style={[styles.tabText, isGold && styles.tabTextActive]}>GOLD</Text>
              </View>
            </Pressable>
            <Pressable
              style={[styles.tab, !isGold && styles.tabActiveShell]}
              onPress={() => setTab('silver')}
            >
              {!isGold ? <MaroonTabGradient borderRadius={14} /> : null}
              <View style={styles.tabInner}>
                <Image source={silverBarImage} style={styles.tabAssetIcon} resizeMode="contain" />
                <Text style={[styles.tabText, !isGold && styles.tabTextActive]}>SILVER</Text>
              </View>
            </Pressable>
          </View>

          <View style={styles.rateCard}>
            {loadingRates ? (
              <ActivityIndicator color={colors.primaryMaroon} style={styles.rateLoader} />
            ) : !rateAvailable ? (
              <Text style={styles.emptyRate}>{emptyMessage}</Text>
            ) : (
              <>
                <View style={styles.rateCardBody}>
                  <View style={styles.rateLeft}>
                    <Text style={styles.buyingLabel}>{buyingPriceLabel}</Text>
                    <Text style={styles.rateValue}>
                      {formatInr(ratePerGram)}
                      <Text style={styles.perGram}> / gram</Text>
                    </Text>
                    <View style={styles.liveBadge}>
                      <View style={styles.liveDot} />
                      <Text style={styles.liveText}>LIVE RATE</Text>
                    </View>
                    <Text style={styles.updatedText}>Updated just now</Text>
                  </View>

                  <View style={styles.rateRight}>
                    <View style={styles.trendIconCircle}>
                      <RateTrendIndicator trend={rateChange.trend} variant="arrow" arrowSize={14} />
                    </View>
                    <Image source={assetBarImage} style={styles.rateAssetImage} resizeMode="contain" />
                  </View>
                </View>
              </>
            )}
          </View>

          <View style={styles.calcCard}>
            <Text style={styles.calcTitle}>Investment Calculator</Text>
            <Text style={styles.inputLabel}>Amount (₹)</Text>
            <View style={styles.amountRow}>
              <Text style={styles.rupee}>₹</Text>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={(text) => setAmount(text.replace(/[^0-9.]/g, ''))}
                placeholder="100"
                placeholderTextColor={colors.greyLight}
                keyboardType="decimal-pad"
                editable={!!rateAvailable && !loadingRates}
              />
            </View>

            <View style={styles.quickRow}>
              {QUICK_AMOUNTS.map((value) => (
                <Pressable
                  key={value}
                  style={[styles.quickChip, amount === value && styles.quickChipActive]}
                  onPress={() => setAmount(value)}
                  disabled={!rateAvailable}
                >
                  <Text
                    style={[styles.quickText, amount === value && styles.quickTextActive]}
                  >
                    ₹{value}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.resultCard}>
              <View style={styles.resultIconCircle}>
                <Image
                  source={quantityImage}
                  style={styles.resultQuantityImage}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.resultTextBlock}>
                <Text style={styles.resultLabel}>You will receive</Text>
                <Text style={styles.resultGrams}>
                  {rateAvailable && Number(amount) > 0 ? formatReceiveGrams(grams) : '—'}
                </Text>
                {rateAvailable && Number(amount) > 0 ? (
                  <Text style={styles.resultHint}>≈ {formatInr(amount)} Investment</Text>
                ) : null}
              </View>
            </View>
          </View>

          <Pressable
            style={[styles.buyButton, !canBuy && styles.buyButtonDisabled]}
            onPress={handleBuyPress}
            disabled={!canBuy}
          >
            <Text style={styles.buyButtonText}>Buy Now</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <BuyConfirmModal
        visible={confirmVisible}
        summary={summary}
        loading={purchasing}
        onCancel={() => !purchasing && setConfirmVisible(false)}
        onConfirm={handleConfirmPurchase}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: SCREEN_BG,
  },
  flex: { flex: 1 },
  scrollView: {
    flex: 1,
    backgroundColor: SCREEN_BG,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  pageTitleBlock: {
    marginBottom: 18,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.darkText,
    letterSpacing: -0.4,
    lineHeight: 32,
  },
  pageTitleGold: {
    color: colors.goldDark,
  },
  pageSubtitle: {
    fontSize: 15,
    color: colors.greyMuted,
    marginTop: 6,
    lineHeight: 21,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 5,
    marginBottom: 16,
    gap: 6,
    ...luxuryShadow,
  },
  tab: {
    flex: 1,
    minHeight: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.white,
  },
  tabActiveShell: {
    backgroundColor: 'transparent',
  },
  tabInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    zIndex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  tabAssetIcon: {
    width: 28,
    height: 28,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.greyMuted,
    letterSpacing: 0.6,
  },
  tabTextActive: {
    color: colors.white,
  },
  rateCard: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    minHeight: 156,
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
    ...luxuryShadow,
  },
  rateLoader: { paddingVertical: 24 },
  emptyRate: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primaryMaroon,
    textAlign: 'center',
  },
  rateCardBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 1,
  },
  rateLeft: {
    flex: 1,
    paddingRight: 12,
    minWidth: 0,
  },
  buyingLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.greyMuted,
    marginBottom: 8,
  },
  rateValue: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primaryMaroon,
    letterSpacing: -0.3,
    lineHeight: 34,
  },
  perGram: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.greyMuted,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 12,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: SUCCESS_GREEN,
    marginRight: 6,
  },
  liveText: {
    fontSize: 11,
    fontWeight: '700',
    color: SUCCESS_GREEN,
    letterSpacing: 0.5,
  },
  updatedText: {
    fontSize: 12,
    color: colors.greyMuted,
    marginTop: 8,
  },
  rateRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    minWidth: 108,
  },
  trendIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(244,196,48,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    alignSelf: 'flex-end',
  },
  rateAssetImage: {
    width: 88,
    height: 72,
  },
  calcCard: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
    ...luxuryShadow,
  },
  calcTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.darkText,
    marginBottom: 16,
    letterSpacing: -0.2,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.greyMuted,
    marginBottom: 10,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.gold,
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 56,
    backgroundColor: colors.white,
  },
  rupee: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.darkText,
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    fontSize: 22,
    fontWeight: '700',
    color: colors.darkText,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
  },
  quickChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: colors.lightBackground,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickChipActive: {
    backgroundColor: colors.primaryMaroon,
    borderColor: colors.primaryMaroon,
  },
  quickText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.darkText,
  },
  quickTextActive: {
    color: colors.white,
  },
  resultCard: {
    marginTop: 18,
    padding: 16,
    backgroundColor: RESULT_CREAM,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.22)',
  },
  resultIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(244,196,48,0.22)',
    borderWidth: 1.5,
    borderColor: 'rgba(244,196,48,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    flexShrink: 0,
    overflow: 'hidden',
  },
  resultQuantityImage: {
    width: 36,
    height: 36,
  },
  resultTextBlock: {
    flex: 1,
    minWidth: 0,
  },
  resultLabel: {
    fontSize: 13,
    color: colors.greyMuted,
    marginBottom: 4,
  },
  resultGrams: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.primaryMaroon,
    letterSpacing: -0.3,
  },
  resultHint: {
    fontSize: 13,
    color: colors.greyMuted,
    marginTop: 4,
  },
  buyButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
  },
  buyButtonDisabled: {
    opacity: 0.45,
  },
  buyButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.darkText,
  },
});
