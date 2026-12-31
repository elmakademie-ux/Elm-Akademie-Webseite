import { ActivityIndicator } from 'react-native';

import { AppText, Button } from '@/components/ui';
import { AuthLayout } from '@/features/auth/auth-layout';
import { useEmailLink } from '@/features/auth/email-link';
import { t } from '@/i18n';
import { colors } from '@/theme';

/** Opened by the link in the confirmation email. */
export default function BestaetigenScreen() {
  const link = useEmailLink();

  switch (link) {
    case null:
      return (
        <AuthLayout title={t.auth.confirmPageTitle}>
          <ActivityIndicator color={colors.primary} accessibilityLabel={t.auth.linkChecking} />
        </AuthLayout>
      );
    case 'signedIn':
      return (
        <AuthLayout title={t.auth.confirmedTitle}>
          <AppText>{t.auth.confirmedBody}</AppText>
          <Button title={t.common.next} href="/" fullWidth />
        </AuthLayout>
      );
    // Supabase confirms the address before it redirects, so signing in works now.
    case 'otherDevice':
      return (
        <AuthLayout title={t.auth.confirmedTitle}>
          <AppText>{t.auth.confirmedElsewhereBody}</AppText>
          <Button title={t.auth.toLogin} href="/anmelden" fullWidth />
        </AuthLayout>
      );
    default:
      return (
        <AuthLayout title={link === 'expired' ? t.auth.linkExpiredTitle : t.auth.linkFailedTitle}>
          <AppText>{t.auth.confirmLinkInvalidBody}</AppText>
          <Button title={t.auth.toLogin} href="/anmelden" fullWidth />
        </AuthLayout>
      );
  }
}
