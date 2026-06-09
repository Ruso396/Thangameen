import { StyleSheet, Text, View } from 'react-native';

import { cardShadow, colors, homeCardGap } from '@/src/constants/theme';

type Props = {
  title: string;
  message?: string;
};

export default function EmptyState({ title, message }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 24,
    marginBottom: homeCardGap,
    alignItems: 'center',
    ...cardShadow,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primaryMaroon,
    textAlign: 'center',
  },
  message: {
    fontSize: 13,
    fontWeight: '400',
    color: colors.greyMuted,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
  },
});
