import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import goldBanner from '../../assets/images/goldbanner.png';
import { colors, homeCardGap } from '@/src/constants/theme';

export default function HeroBanner() {
  return (
    <View style={styles.card}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="heroGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor={colors.primaryMaroon} />
            <Stop offset="100%" stopColor={colors.darkMaroon} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#heroGrad)" rx={16} />
      </Svg>
      <View style={styles.gradient}>
        <View style={styles.left}>
          <Text style={styles.title}>
            Invest in <Text style={styles.titleBold}>Pure Gold</Text>
          </Text>
          <Text style={styles.subtitle}>Secure Your Future</Text>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>Buy Gold Now →</Text>
          </Pressable>
        </View>
        <View style={styles.right}>
          <Image source={goldBanner} style={styles.bannerImage} resizeMode="contain" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 120,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: homeCardGap,
    position: 'relative',
  },
  gradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 8,
    borderRadius: 16,
    overflow: 'hidden',
  },
  left: {
    flex: 1,
    justifyContent: 'center',
    zIndex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.white,
    lineHeight: 20,
  },
  titleBold: {
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '400',
    color: colors.white,
    opacity: 0.9,
    marginTop: 2,
    marginBottom: 10,
  },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  buttonText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primaryMaroon,
  },
  right: {
    justifyContent: 'center',
    alignItems: 'flex-end',
    marginRight: 4,
    maxWidth: 140,
    maxHeight: 100,
  },
  bannerImage: {
    width: 140,
    height: 100,
  },
});
