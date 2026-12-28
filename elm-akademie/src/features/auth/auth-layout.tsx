import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/brand/brand-mark';
import { AppText, Notice } from '@/components/ui';
import { PageTitle } from '@/components/ui/page-title';
import { LevelStairs } from '@/features/learning/level-stairs';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { t } from '@/i18n';
import { colors, gradients, radius, shadows, spacing } from '@/theme';

import { useAuth } from './auth-provider';

type AuthLayoutProps = { title: string; subtitle?: string; children?: ReactNode };

/** Page for signing in and everything around it: a form card, beside the brand on wide windows. */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  const insets = useSafeAreaInsets();
  const isWide = useBreakpoint() === 'expanded';
  const { status } = useAuth();

  return (
    <View style={styles.page}>
      {isWide && (
        <LinearGradient
          colors={gradients.brand.colors}
          locations={gradients.brand.locations}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.brandPanel}>
          <View style={styles.brandText}>
            <AppText variant="title" color="textOnPrimary">
              {t.home.heroTitle}
            </AppText>
            <AppText color="textOnPrimary">{t.home.heroBody}</AppText>
          </View>
          <View style={styles.brandStairs}>
            <LevelStairs />
          </View>
        </LinearGradient>
      )}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <ScrollView
          role="main"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.lg },
          ]}>
          <PageTitle title={title} />
          <View style={styles.column}>
            <View style={styles.brand}>
              <BrandMark />
              <AppText variant="subheading">{t.brand.name}</AppText>
            </View>
            <View style={styles.card}>
              <View style={styles.heading}>
                <AppText variant="title" headingLevel={1}>
                  {title}
                </AppText>
                {subtitle && <AppText color="textMuted">{subtitle}</AppText>}
              </View>
              {status === 'unconfigured' && <Notice tone="error" message={t.auth.unavailable} />}
              {children}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: { flex: 1, flexDirection: 'row', backgroundColor: colors.background },
  brandPanel: {
    flex: 1,
    maxWidth: 560,
    justifyContent: 'space-between',
    padding: spacing.xxl,
    paddingBottom: 0,
  },
  brandText: { maxWidth: 420, gap: spacing.sm },
  brandStairs: { maxWidth: 304 },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: spacing.md },
  column: { width: '100%', maxWidth: 460, alignSelf: 'center', gap: spacing.lg },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  card: {
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    boxShadow: shadows.card,
  },
  heading: { gap: spacing.xxs },
});
