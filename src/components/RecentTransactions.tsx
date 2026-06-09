import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';

import EmptyState from '@/src/components/EmptyState';
import TransactionCard from '@/src/components/TransactionCard';
import { ROUTES } from '@/src/constants/routes';
import { colors, homeCardGap } from '@/src/constants/theme';
import { getAllTransactions, type TransactionRecord } from '@/src/services/transactionsApi';

const HOME_TRANSACTION_LIMIT = 2;

function sortNewestFirst(list: TransactionRecord[]): TransactionRecord[] {
  return [...list].sort((a, b) => {
    const aTime = new Date(a.created_at.includes('T') ? a.created_at : a.created_at.replace(' ', 'T')).getTime();
    const bTime = new Date(b.created_at.includes('T') ? b.created_at : b.created_at.replace(' ', 'T')).getTime();
    return bTime - aTime;
  });
}

export default function RecentTransactions() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllTransactions(10);
      const list = (res.data as { transactions?: TransactionRecord[] })?.transactions ?? [];
      setTransactions(list);
    } catch {
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [loadTransactions])
  );

  const recentTransactions = useMemo(
    () => sortNewestFirst(transactions).slice(0, HOME_TRANSACTION_LIMIT),
    [transactions]
  );

  const handleViewAll = () => {
    router.push(ROUTES.userTransactions as never);
  };

  if (loading) {
    return (
      <View style={styles.section}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Recent Transactions</Text>
        </View>
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={colors.primaryMaroon} />
        </View>
      </View>
    );
  }

  if (transactions.length === 0) {
    return (
      <EmptyState
        title="No Transactions Yet"
        message="Your purchase history will appear here."
      />
    );
  }

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Recent Transactions</Text>
        <Pressable onPress={handleViewAll} hitSlop={8}>
          <Text style={styles.viewAll}>View All →</Text>
        </Pressable>
      </View>

      {recentTransactions.map((tx) => (
        <TransactionCard key={tx.id} tx={tx} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: homeCardGap,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    minHeight: 28,
  },
  headerTitle: {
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
  loadingWrap: {
    minHeight: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
