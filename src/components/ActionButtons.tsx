import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, homeCardGap } from '@/src/constants/theme';
import BuyGoldBarIcon from '@/src/components/svg/BuyGoldBarIcon';
import SellGoldIcon from '@/src/components/svg/SellGoldIcon';

export default function ActionButtons() {
  return (
    <View style={styles.row}>
      <Pressable style={styles.buyButton}>
        <BuyGoldBarIcon size={28} />
        <Text style={styles.buyText}>Buy Gold</Text>
      </Pressable>

      <Pressable style={styles.sellButton}>
        <SellGoldIcon size={28} color={colors.primaryMaroon} />
        <Text style={styles.sellText}>Sell Gold</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: homeCardGap,
  },
  buyButton: {
    flex: 1,
    height: 45,
    borderRadius: 12,
    backgroundColor: colors.primaryMaroon,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buyText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.white,
  },
  sellButton: {
    flex: 1,
    height: 45,
    borderRadius: 12,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.primaryMaroon,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sellText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primaryMaroon,
  },
});
