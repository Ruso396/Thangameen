import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/src/constants/theme';
import { formatGrams, formatInr } from '@/src/utils/format';

export type BuySummary = {
  asset: 'gold' | 'silver';
  amount: string;
  rate: string;
  grams: string;
  purityLabel: string;
};

type Props = {
  visible: boolean;
  summary: BuySummary | null;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function BuyConfirmModal({
  visible,
  summary,
  loading,
  onCancel,
  onConfirm,
}: Props) {
  if (!summary) {
    return null;
  }

  const assetLabel = summary.asset === 'gold' ? 'Gold' : 'Silver';
  const quantityLabel = summary.asset === 'gold' ? 'Gold Quantity' : 'Silver Quantity';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Investment Summary</Text>

          <View style={styles.divider} />

          <SummaryRow label="Type" value={assetLabel} />
          <SummaryRow label="Amount" value={formatInr(summary.amount)} />
          <SummaryRow label="Purity" value={summary.purityLabel} />
          <SummaryRow label="Current Rate" value={`${formatInr(summary.rate)} / g`} />
          <SummaryRow label={quantityLabel} value={formatGrams(summary.grams, 8)} />

          <View style={styles.actions}>
            <Pressable style={styles.cancelButton} onPress={onCancel} disabled={loading}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={[styles.confirmButton, loading && styles.confirmDisabled]}
              onPress={onConfirm}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={colors.white} size="small" />
              ) : (
                <Text style={styles.confirmText}>Confirm Purchase</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 22,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.darkText,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  rowLabel: {
    fontSize: 14,
    color: colors.greyMuted,
  },
  rowValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.darkText,
    maxWidth: '58%',
    textAlign: 'right',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
  },
  cancelButton: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.darkText,
  },
  confirmButton: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: colors.primaryMaroon,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmDisabled: {
    opacity: 0.7,
  },
  confirmText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
  },
});
