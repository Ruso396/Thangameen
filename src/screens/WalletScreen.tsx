import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import EmptyState from '@/src/components/EmptyState';
import ScreenLayout from '@/src/components/ScreenLayout';
import { cardShadow, colors } from '@/src/constants/theme';
import { getWallet } from '@/src/services/walletApi';
import { formatGrams, formatInr, parseProfitLoss, profitLossColor } from '@/src/utils/format';

export default function WalletScreen() {
  const [loading, setLoading] = useState(true);
  const [wallet, setWallet] = useState<Record<string, unknown> | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getWallet();
      setWallet(res.data as Record<string, unknown>);
    } catch {
      setWallet(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (loading) {
    return (
      <ScreenLayout>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primaryMaroon} />
        </View>
      </ScreenLayout>
    );
  }

  const hasHoldings =
    Number(wallet?.total_gold_grams) > 0 ||
    Number(wallet?.total_silver_grams) > 0 ||
    Number(wallet?.total_invested) > 0;

  if (!hasHoldings) {
    return (
      <ScreenLayout>
        <View style={styles.padding}>
          <EmptyState title="No holdings available" message="Your wallet is empty." />
        </View>
      </ScreenLayout>
    );
  }

  const pl = parseProfitLoss(String(wallet?.profit_loss ?? '0'));
  const breakdown = (wallet?.breakdown as { gold_value?: string; silver_value?: string }) ?? {};

  return (
    <ScreenLayout>
      <ScrollView contentContainerStyle={styles.padding}>
        <View style={styles.card}>
          <WalletRow label="Total Gold" value={formatGrams(String(wallet?.total_gold_grams ?? 0))} />
          <WalletRow
            label="Total Silver"
            value={formatGrams(String(wallet?.total_silver_grams ?? 0))}
          />
          <WalletRow label="Total Invested" value={formatInr(String(wallet?.total_invested ?? 0))} />
          <WalletRow label="Current Value" value={formatInr(String(wallet?.current_portfolio_value ?? 0))} />
          <WalletRow
            label="Gold Value (live)"
            value={formatInr(breakdown.gold_value ?? 0)}
          />
          <WalletRow
            label="Silver Value (live)"
            value={formatInr(breakdown.silver_value ?? 0)}
          />
          <WalletRow label="Profit / Loss" value={pl.text} highlight={profitLossColor(pl.sign)} />
        </View>
      </ScrollView>
    </ScreenLayout>
  );
}

function WalletRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: string;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, highlight ? { color: highlight } : null]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  padding: { padding: 16 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    ...cardShadow,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: { fontSize: 14, color: colors.greyMuted },
  value: { fontSize: 14, fontWeight: '700', color: colors.darkText },
});
