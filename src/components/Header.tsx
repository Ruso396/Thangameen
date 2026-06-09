import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import goldFishLogo from '../../assets/images/goldfish.png';
import BellIcon from '@/src/components/svg/BellIcon';
import HamburgerIcon from '@/src/components/svg/HamburgerIcon';
import ProfileIcon from '@/src/components/svg/ProfileIcon';
import { useDrawer } from '@/src/context/DrawerContext';
import { useAuth } from '@/src/context/AuthContext';
import { colors } from '@/src/constants/theme';

type Props = {
  subtitle?: string;
};

export default function Header({ subtitle = 'Digital Gold' }: Props) {
  const { openDrawer } = useDrawer();
  const { role } = useAuth();
  const isAdmin = role === 'admin';

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.container}>
        <Pressable style={styles.sideButton} hitSlop={8} onPress={openDrawer}>
          <HamburgerIcon />
        </Pressable>

        <View style={styles.center}>
          <Image source={goldFishLogo} style={styles.logo} resizeMode="contain" />
          <View style={styles.titleBlock}>
            <Text style={styles.title}>ThangaMeen</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
        </View>

        <Pressable
          style={styles.sideButton}
          hitSlop={8}
          onPress={isAdmin ? openDrawer : undefined}
        >
          {isAdmin ? <ProfileIcon size={22} color={colors.white} /> : <BellIcon />}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.primaryMaroon,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    overflow: 'hidden',
  },
  container: {
    height: 80,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: colors.primaryMaroon,
  },
  sideButton: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 42,
    height: 42,
    marginRight: 8,
  },
  titleBlock: {
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 10,
    fontWeight: '400',
    color: colors.white,
    opacity: 0.65,
    marginTop: 1,
  },
});
