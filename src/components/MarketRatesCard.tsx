import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import EmptyState from '@/src/components/EmptyState';
import RateTrendIndicator from '@/src/components/RateTrendIndicator';
import GoldBarIcon from '@/src/components/svg/GoldBarIcon';
import SilverBarIcon from '@/src/components/svg/SilverBarIcon';
import { cardShadow, colors, homeCardGap } from '@/src/constants/theme';
import { getLatestGoldRate } from '@/src/services/goldApi';
import { getSilverRate } from '@/src/services/silverApi';
import { formatInrWhole } from '@/src/utils/format';
import { parseRateChangePercent, rateTrendColor } from '@/src/utils/rateTrend';
import silverBarImage from '../../assets/images/silverbar.png';

const GOLD_CARAT = '24';

export default function MarketRatesCard() {
  const [loading, setLoading] = useState(true);
  const [goldPrice, setGoldPrice] = useState<string | null>(null);
  const [goldChangePercent, setGoldChangePercent] = useState<string | null>(null);
  const [silverPrice, setSilverPrice] = useState<string | null>(null);
  const [silverChangePercent, setSilverChangePercent] = useState<string | null>(null);

  const loadRates = useCallback(async () => {
    setLoading(true);
    try {
      const [goldRes, silverRes] = await Promise.all([getLatestGoldRate(GOLD_CARAT), getSilverRate()]);

      const goldData = goldRes.data as {
        available?: boolean;
        price_per_gram?: string;
        change_percent?: string | null;
      };
      if (goldData?.available && goldData.price_per_gram) {
        setGoldPrice(goldData.price_per_gram);
        setGoldChangePercent(goldData.change_percent ?? null);
      } else {
        setGoldPrice(null);
        setGoldChangePercent(null);
      }

      const silverData = silverRes.data as {
        rate?: { price_per_gram: string };
        change_percent?: string | null;
      };
      if (silverData?.rate?.price_per_gram) {
        setSilverPrice(silverData.rate.price_per_gram);
        setSilverChangePercent(silverData.change_percent ?? null);
      } else {
        setSilverPrice(null);
        setSilverChangePercent(null);
      }
    } catch {
      setGoldPrice(null);
      setGoldChangePercent(null);
      setSilverPrice(null);
      setSilverChangePercent(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadRates();
    }, [loadRates])
  );

  if (loading) {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>TODAY&apos;S MARKET RATES</Text>
        <View style={[styles.card, styles.centered]}>
          <ActivityIndicator color={colors.primaryMaroon} />
        </View>
      </View>
    );
  }

  if (!goldPrice && !silverPrice) {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>TODAY&apos;S MARKET RATES</Text>
        <EmptyState
          title="No Market Rates Available"
          message="Admin has not set gold or silver rates yet."
        />
      </View>
    );
  }

  const goldChange = parseRateChangePercent(goldChangePercent);
  const silverChange = parseRateChangePercent(silverChangePercent);
  const silverChangeColor = rateTrendColor(silverChange.trend, {
    up: colors.successGreen,
    down: '#D32F2F',
    neutral: colors.greyMuted,
  });

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>TODAY&apos;S MARKET RATES</Text>

      <View style={styles.card}>
        <View style={styles.columnsRow}>
          {/* Gold column */}
          <View style={styles.column}>
            <View style={styles.metalHeader}>
              <GoldBarIcon size={16} color={colors.goldDark} />
              <Text style={styles.metalLabel}>GOLD · 24K · 999.9</Text>
            </View>

            {goldPrice ? (
              <>
                <View style={styles.priceRow}>
                  <Text style={styles.price}>{formatInrWhole(goldPrice)}</Text>
                  <Text style={styles.perGram}>/gram</Text>
                </View>
                <View style={styles.chartWrap}>
                  <RateTrendIndicator trend={goldChange.trend} variant="chart" />
                </View>
                <Pressable style={styles.chartLink}>
                  <Text style={styles.chartLinkText}>View Gold Chart →</Text>
                </Pressable>
              </>
            ) : (
              <Text style={styles.unavailable}>No gold rate</Text>
            )}
          </View>

          <View style={styles.columnDividerWrap}>
            <View style={styles.columnDivider} />
          </View>

          {/* Silver column */}
          <View style={styles.column}>
            <View style={styles.silverTop}>
              <View style={styles.silverLeft}>
                <View style={styles.metalHeader}>
                  <SilverBarIcon size={16} color={colors.grey} />
                  <Text style={styles.metalLabel}>SILVER · 999</Text>
                </View>

                {silverPrice ? (
                  <>
                    <View style={styles.priceRow}>
                      <Text style={styles.price}>{formatInrWhole(silverPrice)}</Text>
                      <Text style={styles.perGram}>/gram</Text>
                    </View>
                    {silverChange.label ? (
                      <View style={styles.changeBlock}>
                        <View style={styles.changeRow}>
                          <RateTrendIndicator
                            trend={silverChange.trend}
                            variant="arrow"
                            arrowSize={9}
                          />
                          <Text style={[styles.changeText, { color: silverChangeColor }]}>
                            {silverChange.label}
                          </Text>
                        </View>
                        <Text style={styles.changeHint}>Since last update</Text>
                      </View>
                    ) : null}
                  </>
                ) : (
                  <Text style={styles.unavailable}>No silver rate</Text>
                )}
              </View>

              {silverPrice ? (
                <Image
                  source={silverBarImage}
                  resizeMode="contain"
                  style={styles.silverImage}
                />
              ) : null}
            </View>

            {silverPrice ? (
              <Pressable style={styles.chartLink}>
                <Text style={styles.chartLinkText}>View Silver Chart →</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: homeCardGap,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.greyMuted,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    ...cardShadow,
  },
  centered: {
    minHeight: 130,
    alignItems: 'center',
    justifyContent: 'center',
  },
  columnsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  column: {
    flex: 1,
    paddingHorizontal: 6,
    justifyContent: 'space-between',
    minHeight: 148,
  },
  columnDividerWrap: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  columnDivider: {
    width: 1,
    height: 96,
    backgroundColor: colors.border,
  },
  metalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 6,
  },
  metalLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: colors.greyMuted,
    letterSpacing: 0.3,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  price: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.primaryMaroon,
    lineHeight: 26,
  },
  perGram: {
    fontSize: 11,
    fontWeight: '400',
    color: colors.greyMuted,
    marginLeft: 2,
    marginBottom: 2,
  },
  chartWrap: {
    marginTop: 2,
    marginBottom: 4,
  },
  chartLink: {
    alignSelf: 'flex-end',
    marginTop: 'auto',
    paddingTop: 4,
  },
  chartLinkText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primaryMaroon,
  },
  silverTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  silverLeft: {
    flex: 1,
    paddingRight: 4,
  },
  silverImage: {
    width: 68,
    height: 56,
    marginTop: -4,
  },
  changeBlock: {
    marginTop: 4,
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  changeHint: {
    fontSize: 10,
    fontWeight: '400',
    color: '#999999',
    marginTop: 2,
    marginLeft: 12,
  },
  unavailable: {
    fontSize: 11,
    color: colors.greyMuted,
    marginTop: 8,
  },
});
