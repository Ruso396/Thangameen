import { Link } from 'expo-router';
import { useState } from 'react';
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
import { registerAccount, type UserRole } from '@/src/services/authApi';

import goldFishLogo from '../../assets/images/goldfish.png';

const SCREEN_BG = '#FFF9EE';
const SECONDARY_MAROON = '#9E102B';

function HeroGradient() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id="registerHeroGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={colors.primaryMaroon} />
          <Stop offset="55%" stopColor={SECONDARY_MAROON} />
          <Stop offset="100%" stopColor={colors.darkMaroon} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#registerHeroGrad)" />
    </Svg>
  );
}

export default function RegisterScreen() {
  const { signIn } = useAuth();
  const [role, setRole] = useState<UserRole>('user');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    setError('');

    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill all required fields');
      return;
    }

    if (role === 'user' && !mobile.trim()) {
      setError('Mobile number is required for user registration');
      return;
    }

    setLoading(true);
    try {
      const res = await registerAccount({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        mobile: role === 'user' ? mobile.trim() : undefined,
      });

      const data = res.data;

      if (!data?.token) {
        setError('Invalid registration response from server');
        return;
      }

      await signIn(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Registration failed');
    } finally {
      setLoading(false);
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
                <Text style={styles.formTitle}>Create Account</Text>
                <Text style={styles.formSubtitle}>
                  Join ThangaMeen — start your gold savings journey
                </Text>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Register as</Text>
                <View style={styles.roleRow}>
                  <Pressable
                    style={[styles.roleButton, role === 'user' && styles.roleButtonActive]}
                    onPress={() => setRole('user')}
                  >
                    <Text style={[styles.roleText, role === 'user' && styles.roleTextActive]}>
                      User
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[styles.roleButton, role === 'admin' && styles.roleButtonActive]}
                    onPress={() => setRole('admin')}
                  >
                    <Text style={[styles.roleText, role === 'admin' && styles.roleTextActive]}>
                      Admin
                    </Text>
                  </Pressable>
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Name</Text>
                <View style={styles.inputShell}>
                  <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="Your name"
                    placeholderTextColor={colors.greyLight}
                  />
                </View>
              </View>

              {role === 'user' ? (
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Mobile</Text>
                  <View style={styles.inputShell}>
                    <TextInput
                      style={styles.input}
                      value={mobile}
                      onChangeText={setMobile}
                      placeholder="10-digit mobile"
                      placeholderTextColor={colors.greyLight}
                      keyboardType="phone-pad"
                      maxLength={10}
                    />
                  </View>
                </View>
              ) : null}

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email</Text>
                <View style={styles.inputShell}>
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Email address"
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
                    placeholder="Minimum 8 characters"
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
                onPress={handleRegister}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={colors.darkText} />
                ) : (
                  <Text style={styles.buttonText}>Create Account</Text>
                )}
              </Pressable>

              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>Already a member?</Text>
                <View style={styles.dividerLine} />
              </View>

              <Text style={styles.footer}>
                Already have an account?{' '}
                <Link href={'/(auth)/login' as never} style={styles.link}>
                  Sign In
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
    paddingBottom: 32,
  },
  hero: {
    minHeight: 240,
    paddingBottom: 44,
    overflow: 'hidden',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  heroContent: {
    alignItems: 'center',
    paddingTop: 20,
    paddingHorizontal: 24,
  },
  logoRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 2,
    borderColor: 'rgba(244,196,48,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logo: {
    width: 50,
    height: 50,
  },
  brandName: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -0.5,
  },
  brandTagline: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.88)',
    marginTop: 4,
    letterSpacing: 0.2,
  },
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 7,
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
    marginTop: -28,
    marginHorizontal: 20,
    backgroundColor: colors.white,
    borderRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 26,
    paddingBottom: 28,
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.18)',
    ...cardShadow,
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 6,
  },
  formHeader: {
    marginBottom: 20,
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
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.grey,
    marginBottom: 8,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  roleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  roleButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(244,196,48,0.35)',
    backgroundColor: SCREEN_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleButtonActive: {
    backgroundColor: colors.primaryMaroon,
    borderColor: colors.primaryMaroon,
    shadowColor: colors.primaryMaroon,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  roleText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.darkText,
    letterSpacing: 0.2,
  },
  roleTextActive: {
    color: colors.white,
  },
  inputShell: {
    backgroundColor: SCREEN_BG,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(244,196,48,0.35)',
    overflow: 'hidden',
  },
  input: {
    height: 50,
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
    marginTop: 22,
    marginBottom: 14,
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
