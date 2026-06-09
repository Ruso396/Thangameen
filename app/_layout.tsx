import 'react-native-gesture-handler';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AuthLoadingScreen from '@/src/components/AuthLoadingScreen';
import { AuthProvider, useAuth } from '@/src/context/AuthContext';

function RootNavigator() {
  const { isLoading, isAuthenticated, isUser, isAdmin } = useAuth();

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={isLoading || !isAuthenticated}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="index" />
        </Stack.Protected>

        <Stack.Protected guard={!isLoading && isAuthenticated && isUser}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>

        <Stack.Protected guard={!isLoading && isAuthenticated && isAdmin}>
          <Stack.Screen name="(admin)" />
        </Stack.Protected>

        <Stack.Protected guard={!isLoading && isAuthenticated}>
          <Stack.Screen name="settings" />
        </Stack.Protected>
      </Stack>

      {isLoading ? (
        <View style={styles.loadingOverlay} pointerEvents="auto">
          <AuthLoadingScreen />
        </View>
      ) : null}
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="auto" />
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
  },
});
