import { StyleSheet, Text, View } from 'react-native';

import { cardShadow, colors } from '@/src/constants/theme';
import CalendarIcon from '@/src/components/svg/CalendarIcon';
import DocumentIcon from '@/src/components/svg/DocumentIcon';
import PeopleIcon from '@/src/components/svg/PeopleIcon';
import PiggyBankIcon from '@/src/components/svg/PiggyBankIcon';

const actions = [
  { Icon: CalendarIcon, label: 'SIP Plan' },
  { Icon: PiggyBankIcon, label: 'Gold Savings' },
  { Icon: DocumentIcon, label: 'Transaction' },
  { Icon: PeopleIcon, label: 'Refer & Earn' },
] as const;

export default function QuickActions() {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>QUICK ACTIONS</Text>
      <View style={styles.row}>
        {actions.map(({ Icon, label }) => (
          <View key={label} style={styles.item}>
            <Icon size={26} color={colors.primaryMaroon} />
            <Text style={styles.itemLabel}>{label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    ...cardShadow,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.greyMuted,
    letterSpacing: 0.8,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  itemLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.darkText,
    textAlign: 'center',
  },
});
