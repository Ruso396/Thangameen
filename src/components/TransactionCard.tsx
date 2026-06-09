import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import ChevronRightIcon from '@/src/components/svg/ChevronRightIcon';
import CheckCircleIcon from '@/src/components/svg/CheckCircleIcon';
import { colors } from '@/src/constants/theme';
import type { TransactionRecord } from '@/src/services/transactionsApi';
import { formatGrams, formatInr } from '@/src/utils/format';

import goldBarImage from '../../assets/images/goldbar.png';
import silverBarImage from '../../assets/images/silverbar.png';

const SUCCESS_GREEN = '#2FA84F';
const SILVER_TINT_BG = '#F5F6F8';
const TX_GOLD_TINT = '#FFF8E7';

const luxuryShadow = {
  shadowColor: '#1A1A1A',
  shadowOpacity: 0.06,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

function formatTransactionDate(iso: string): string {
  const date = new Date(iso.includes('T') ? iso : iso.replace(' ', 'T'));
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  const dayPart = date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = date
    .toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
    .replace(/\s/g, ' ');
  return `${dayPart} • ${timePart}`;
}

function capitalizeStatus(status?: string): string {
  const value = status ?? 'completed';
  return value.charAt(0).toUpperCase() + value.slice(1);
}

type Props = {
  tx: TransactionRecord;
};

export default function TransactionCard({ tx }: Props) {
  const isGold = tx.type === 'gold';
  const title = isGold ? 'Gold Purchase' : 'Silver Purchase';
  const statusLabel = capitalizeStatus(tx.status);

  return (
    <Pressable>
      {({ pressed }) => (
        <View style={[styles.txCard, pressed && styles.txCardPressed]}>
          <View
            style={[
              styles.txIconCircle,
              isGold ? styles.txIconCircleGold : styles.txIconCircleSilver,
            ]}
          >
            <Image
              source={isGold ? goldBarImage : silverBarImage}
              style={styles.txIconImage}
              resizeMode="contain"
            />
          </View>

          <View style={styles.txCenter}>
            <View style={styles.txTitleBlock}>
              <View style={[styles.txBadge, isGold ? styles.txBadgeGold : styles.txBadgeSilver]}>
                <Text
                  style={[styles.txBadgeText, isGold ? styles.txBadgeTextGold : styles.txBadgeTextSilver]}
                >
                  {isGold ? 'GOLD' : 'SILVER'}
                </Text>
              </View>
              <Text
                style={styles.txTitle}
                numberOfLines={1}
                ellipsizeMode="tail"
                adjustsFontSizeToFit
                minimumFontScale={0.85}
              >
                {title}
              </Text>
            </View>
            <Text style={styles.txDate}>{formatTransactionDate(tx.created_at)}</Text>
            <View style={styles.txStatusRow}>
              <CheckCircleIcon size={16} color={SUCCESS_GREEN} />
              <Text style={styles.txStatus}>{statusLabel}</Text>
            </View>
          </View>

          <View style={styles.txRight}>
            <Text style={styles.txAmount}>{formatInr(tx.amount)}</Text>
            <Text style={styles.txGrams}>{formatGrams(tx.grams, 8)}</Text>
            <Text style={styles.txRate}>Rate: {formatInr(tx.rate)}/g</Text>
          </View>

          <View style={styles.txChevronWrap}>
            <ChevronRightIcon size={20} color={colors.primaryMaroon} />
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 14,
    ...luxuryShadow,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
  },
  txCardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  txIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    flexShrink: 0,
  },
  txIconCircleGold: {
    backgroundColor: TX_GOLD_TINT,
  },
  txIconCircleSilver: {
    backgroundColor: SILVER_TINT_BG,
  },
  txIconImage: {
    width: 32,
    height: 32,
  },
  txCenter: {
    flex: 1,
    minWidth: 0,
    paddingRight: 6,
  },
  txTitleBlock: {
    alignSelf: 'stretch',
    width: '100%',
    minWidth: 0,
    marginBottom: 4,
  },
  txBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 4,
    flexShrink: 0,
  },
  txBadgeGold: {
    backgroundColor: 'rgba(244,196,48,0.22)',
  },
  txBadgeSilver: {
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  txBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  txBadgeTextGold: {
    color: colors.goldDark,
  },
  txBadgeTextSilver: {
    color: colors.grey,
  },
  txTitle: {
    alignSelf: 'stretch',
    width: '100%',
    maxWidth: '100%',
    fontSize: 15,
    fontWeight: '600',
    color: colors.darkText,
    lineHeight: 18,
  },
  txDate: {
    fontSize: 12,
    color: colors.greyMuted,
    marginTop: 2,
  },
  txStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  txStatus: {
    fontSize: 13,
    fontWeight: '600',
    color: SUCCESS_GREEN,
  },
  txRight: {
    alignItems: 'flex-end',
    flexShrink: 0,
    marginLeft: 4,
    maxWidth: 118,
  },
  txAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.darkText,
  },
  txGrams: {
    fontSize: 15,
    fontWeight: '600',
    color: SUCCESS_GREEN,
    marginTop: 2,
  },
  txRate: {
    fontSize: 10,
    color: colors.greyMuted,
    marginTop: 3,
  },
  txChevronWrap: {
    marginLeft: 2,
    justifyContent: 'center',
    flexShrink: 0,
  },
});
