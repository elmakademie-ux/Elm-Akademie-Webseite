import '@/global.css';

import {
  Lexend_400Regular,
  Lexend_500Medium,
  Lexend_600SemiBold,
  useFonts,
} from '@expo-google-fonts/lexend';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';

import { BrandMark } from '@/components/brand/brand-mark';
import { getAccess, startRoute } from '@/features/auth/access';
import { AuthProvider, useAuth } from '@/features/auth/auth-provider';
import { ProfileError } from '@/features/auth/profile-error';
import { t } from '@/i18n';
import { colors, spacing } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Lexend_400Regular,
    Lexend_500Medium,
    Lexend_600SemiBold,
  });
  // Web pages preload the font in their HTML and need not wait for it. If the
  // font fails to load in the app, it still opens with the system font.
  const ready = Platform.OS === 'web' || fontsLoaded || fontError !== null;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <RootNavigator />
    </AuthProvider>
  );
}

function RootNavigator() {
  const auth = useAuth();

  if (auth.status === 'loading') return <LoadingScreen />;
  if (auth.status === 'error') return <ProfileError />;

  const access = getAccess(auth, __DEV__);
  const redirectTo = startRoute[access];

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Protected guard={access === 'app'} redirectTo={redirectTo}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={access === 'onboarding'} redirectTo={redirectTo}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
      <Stack.Protected guard={access === 'guest'} redirectTo={redirectTo}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      {/* Email links open these pages, signed in or not. */}
      <Stack.Screen name="bestaetigen" />
      <Stack.Screen name="passwort-neu" />
      <Stack.Protected guard={__DEV__}>
        <Stack.Screen name="design-system" />
      </Stack.Protected>
    </Stack>
  );
}

function LoadingScreen() {
  return (
    <View style={styles.loading}>
      <BrandMark size={64} />
      <ActivityIndicator color={colors.primary} accessibilityLabel={t.common.loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    backgroundColor: colors.background,
  },
});
