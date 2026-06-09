import { ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ActionButtons from '@/src/components/ActionButtons';
import { getBottomNavHeight } from '@/src/components/BottomNavigation';
import MarketRatesCard from '@/src/components/MarketRatesCard';
import Header from '@/src/components/Header';
import HeroBanner from '@/src/components/HeroBanner';
import PortfolioCard from '@/src/components/PortfolioCard';
import RecentTransactions from '@/src/components/RecentTransactions';
import { colors } from '@/src/constants/theme';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const bottomPadding = getBottomNavHeight(insets.bottom) + 40;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryMaroon} />
      <Header />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
      >
        <HeroBanner />
        <MarketRatesCard />
        <PortfolioCard />
        <ActionButtons />
        <RecentTransactions />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.lightBackground,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
});
