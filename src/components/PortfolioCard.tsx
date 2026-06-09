import { useFocusEffect } from 'expo-router';
import type { ReactNode } from 'react';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import EmptyState from '@/src/components/EmptyState';
import RateTrendIndicator from '@/src/components/RateTrendIndicator';
import GoldBarIcon from '@/src/components/svg/GoldBarIcon';
import GrowthIcon from '@/src/components/svg/GrowthIcon';
import RupeeIcon from '@/src/components/svg/RupeeIcon';
import { cardShadow, colors, homeCardGap } from '@/src/constants/theme';
import { getLatestGoldRate } from '@/src/services/goldApi';
import { getPortfolio } from '@/src/services/walletApi';
import {
  formatGramsDisplay,
  formatInr,
  formatInrWhole,
  formatProfitLossValue,
  parseProfitLoss,
  profitLossColor,
} from '@/src/utils/format';
import type { RateTrend } from '@/src/utils/rateTrend';

const DIVIDER_HEIGHT = 47;

type StatColumnProps = {
  icon: ReactNode;
  label: string;
  value: string;
};

function StatColumn({ icon, label, value }: StatColumnProps) {
  return (
    <View style={styles.column}>
      <View style={styles.iconCircle}>{icon}</View>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function ColumnDivider() {
  return (
    <View style={styles.dividerWrap}>
      <View style={styles.divider} />
    </View>
  );
}

export default function PortfolioCard() {
  const [loading, setLoading] = useState(true);
  const [goldGrams, setGoldGrams] = useState('0');
  const [silverGrams, setSilverGrams] = useState('0');
  const [currentValue, setCurrentValue] = useState('0');
  const [totalInvested, setTotalInvested] = useState('0');
  const [profitLoss, setProfitLoss] = useState('0');
  const [goldRateLabel, setGoldRateLabel] = useState<string | null>(null);
  const [hasInvestments, setHasInvestments] = useState(false);

  const loadPortfolio = useCallback(async () => {
    setLoading(true);
    try {
      const [portfolioRes, goldRes] = await Promise.all([getPortfolio(), getLatestGoldRate('24')]);
      const data = portfolioRes.data as {
        gold_grams?: string;
        silver_grams?: string;
        current_value?: string;
        total_invested?: string;
        profit_loss?: string;
      };

      const gold = data?.gold_grams ?? '0';
      const silver = data?.silver_grams ?? '0';
      const invested = data?.total_invested ?? '0';

      setGoldGrams(gold);
      setSilverGrams(silver);
      setCurrentValue(data?.current_value ?? '0');
      setTotalInvested(invested);
      setProfitLoss(data?.profit_loss ?? '0');
      setHasInvestments(Number(invested) > 0 || Number(gold) > 0 || Number(silver) > 0);

      const goldData = goldRes.data as { available?: boolean; price_per_gram?: string };
      if (goldData?.available && goldData.price_per_gram) {
        setGoldRateLabel(`${formatInrWhole(goldData.price_per_gram)}/g`);
      } else {
        setGoldRateLabel(null);
      }
    } catch {
      setHasInvestments(false);
      setGoldRateLabel(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPortfolio();
    }, [loadPortfolio])
  );

  if (loading) {
    return (
      <View style={[styles.card, styles.centered]}>
        <ActivityIndicator color={colors.primaryMaroon} />
      </View>
    );
  }

  if (!hasInvestments) {
    return (
      <EmptyState
        title="No investments yet"
        message="Start your first Gold Investment to build your portfolio."
      />
    );
  }

  const pl = parseProfitLoss(profitLoss);
  const profitLossTrend: RateTrend =
    pl.sign === 'positive' ? 'up' : pl.sign === 'negative' ? 'down' : 'neutral';

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.label}>YOUR PORTFOLIO</Text>
        {goldRateLabel ? (
          <View style={styles.goldRateInfo}>
            <Text style={styles.goldRateHint}>Current Gold Rate</Text>
            <Text style={styles.goldRateValue}>{goldRateLabel}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.statsRow}>
        <StatColumn
          icon={<GoldBarIcon size={18} color={colors.goldDark} />}
          label="Total Gold"
          value={formatGramsDisplay(goldGrams)}
        />
        <ColumnDivider />
        <StatColumn
          icon={<RupeeIcon size={18} color={colors.goldDark} />}
          label="Current Value"
          value={formatInr(currentValue)}
        />
        <ColumnDivider />
        <StatColumn
          icon={<GrowthIcon size={18} color={colors.goldDark} />}
          label="Total Invested"
          value={formatInr(totalInvested)}
        />
      </View>

      <View style={styles.footerDivider} />

      <View style={styles.footerRow}>
        <Text style={styles.profitLabel}>Profit / Loss</Text>
        <View style={styles.profitValueRow}>
          <RateTrendIndicator trend={profitLossTrend} variant="arrow" arrowSize={11} />
          <Text style={[styles.profitValue, { color: profitLossColor(pl.sign) }]}>
            {formatProfitLossValue(profitLoss)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: homeCardGap,
    ...cardShadow,
  },
  centered: {
    minHeight: 140,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.greyMuted,
    letterSpacing: 0.8,
    flex: 1,
  },
  goldRateInfo: {
    alignItems: 'flex-end',
    maxWidth: '48%',
  },
  goldRateHint: {
    fontSize: 9,
    fontWeight: '500',
    color: colors.greyMuted,
    marginBottom: 2,
  },
  goldRateValue: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.grey,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  column: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '400',
    color: colors.greyMuted,
    textAlign: 'center',
    marginBottom: 4,
    minHeight: 14,
  },
  statValue: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.darkText,
    textAlign: 'center',
    minHeight: 16,
  },
  dividerWrap: {
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  divider: {
    width: 1,
    height: DIVIDER_HEIGHT,
    backgroundColor: colors.border,
  },
  footerDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginTop: 14,
    marginBottom: 10,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profitLabel: {
    fontSize: 13,
    fontWeight: '400',
    color: colors.greyMuted,
  },
  profitValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  profitValue: {
    fontSize: 13,
    fontWeight: '700',
  },
});
