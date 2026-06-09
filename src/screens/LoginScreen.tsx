import { Link } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import ShieldCheckIcon from '@/src/components/svg/ShieldCheckIcon';
import { cardShadow, colors } from '@/src/constants/theme';
import { useAuth } from '@/src/context/AuthContext';
import { loginAccount } from '@/src/services/authApi';

import goldFishLogo from '../../assets/images/goldfish.png';

const SCREEN_BG = '#FFF9EE';
const SECONDARY_MAROON = '#9E102B';

function HeroGradient() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id="loginHeroGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={colors.primaryMaroon} />
          <Stop offset="55%" stopColor={SECONDARY_MAROON} />
          <Stop offset="100%" stopColor={colors.darkMaroon} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#loginHeroGrad)" />
    </Svg>
  );
}

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const handleLogin = async () => {
    setError('');

    if (!identifier.trim() || !password) {
      setError('Enter mobile/email and password');
      return;
    }

    setLoading(true);
    try {
      const res = await loginAccount({ identifier: identifier.trim(), password });
      const data = res.data;

      if (!data?.token) {
        throw new Error('Invalid login response from server');
      }

      await signIn(data);
    } catch (e) {
      if (isMountedRef.current) {
        setError(e instanceof Error ? e.message : 'Login failed');
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryMaroon} />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.hero}>
              <HeroGradient />
              <View style={styles.heroContent}>
                <View style={styles.logoRing}>
                  <Image source={goldFishLogo} style={styles.logo} resizeMode="contain" />
                </View>
                <Text style={styles.brandName}>ThangaMeen</Text>
                <Text style={styles.brandTagline}>Digital Gold & Silver Savings</Text>
                <View style={styles.trustBadge}>
                  <ShieldCheckIcon size={14} color={colors.gold} />
                  <Text style={styles.trustText}>Secure · Trusted · Simple</Text>
                </View>
              </View>
            </View>

            <View style={styles.formSheet}>
              <View style={styles.formHeader}>
                <Text style={styles.formTitle}>Sign In</Text>
                <Text style={styles.formSubtitle}>Welcome back — access your portfolio</Text>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Mobile / Email</Text>
                <View style={styles.inputShell}>
                  <TextInput
                    style={styles.input}
                    value={identifier}
                    onChangeText={setIdentifier}
                    placeholder="User mobile or admin email"
                    placeholderTextColor={colors.greyLight}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.inputShell}>
                  <TextInput
                    style={styles.input}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Enter password"
                    placeholderTextColor={colors.greyLight}
                    secureTextEntry
                  />
                </View>
              </View>

              {error ? (
                <View style={styles.errorBox}>
                  <Text style={styles.error}>{error}</Text>
                </View>
              ) : null}

              <Pressable
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={colors.darkText} />
                ) : (
                  <Text style={styles.buttonText}>Sign In</Text>
                )}
              </Pressable>

              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>New here?</Text>
                <View style={styles.dividerLine} />
              </View>

              <Text style={styles.footer}>
                Don&apos;t have an account?{' '}
                <Link href={'/(auth)/register' as never} style={styles.link}>
                  Create Account
                </Link>
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: SCREEN_BG,
  },
  safe: {
    flex: 1,
    backgroundColor: SCREEN_BG,
  },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
  },
  hero: {
    minHeight: 280,
    paddingBottom: 48,
    overflow: 'hidden',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  heroContent: {
    alignItems: 'center',
    paddingTop: 28,
    paddingHorizontal: 24,
  },
  logoRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 2,
    borderColor: 'rgba(244,196,48,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logo: {
    width: 56,
    height: 56,
  },
  brandName: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -0.5,
  },
  brandTagline: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.88)',
    marginTop: 6,
    letterSpacing: 0.2,
  },
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.25)',
  },
  trustText: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.92)',
    letterSpacing: 0.6,
  },
  formSheet: {
    marginTop: -32,
    marginHorizontal: 20,
    backgroundColor: colors.white,
    borderRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 28,
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.18)',
    ...cardShadow,
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 6,
  },
  formHeader: {
    marginBottom: 22,
  },
  formTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.darkText,
    letterSpacing: -0.4,
  },
  formSubtitle: {
    fontSize: 14,
    color: colors.greyMuted,
    marginTop: 6,
    lineHeight: 20,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.grey,
    marginBottom: 8,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  inputShell: {
    backgroundColor: SCREEN_BG,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(244,196,48,0.35)',
    overflow: 'hidden',
  },
  input: {
    height: 52,
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '500',
    color: colors.darkText,
  },
  errorBox: {
    backgroundColor: 'rgba(139,30,45,0.08)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: 'rgba(139,30,45,0.15)',
  },
  error: {
    color: colors.primaryMaroon,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  button: {
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(217,165,32,0.5)',
    shadowColor: colors.goldDark,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  buttonDisabled: { opacity: 0.65 },
  buttonText: {
    color: colors.darkText,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.greyMuted,
    letterSpacing: 0.3,
  },
  footer: {
    textAlign: 'center',
    fontSize: 14,
    color: colors.greyMuted,
    lineHeight: 22,
  },
  link: {
    color: colors.primaryMaroon,
    fontWeight: '800',
  },
});
