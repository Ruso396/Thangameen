import type { ReactNode } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getBottomNavHeight } from '@/src/components/BottomNavigation';
import Header from '@/src/components/Header';
import { colors } from '@/src/constants/theme';

type Props = {
  children: ReactNode;
  /** When false, omits bottom tab bar padding (e.g. stack screens without tabs). */
  includeBottomNavPadding?: boolean;
  /** Header subtitle below ThangaMeen (default: Digital Gold). */
  headerSubtitle?: string;
};

export default function ScreenLayout({
  children,
  includeBottomNavPadding = true,
  headerSubtitle,
}: Props) {
  const insets = useSafeAreaInsets();
  const bottomPadding = includeBottomNavPadding
    ? getBottomNavHeight(insets.bottom) + 16
    : 16;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryMaroon} />
      <Header subtitle={headerSubtitle} />
      <View style={[styles.content, { paddingBottom: bottomPadding }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.lightBackground,
  },
  content: {
    flex: 1,
  },
});
