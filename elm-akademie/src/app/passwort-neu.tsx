import { useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { AppText, Button, Notice, PasswordInput } from '@/components/ui';
import { setNewPassword } from '@/features/auth/auth-api';
import { errorMessage } from '@/features/auth/auth-errors';
import { AuthLayout } from '@/features/auth/auth-layout';
import { useEmailLink } from '@/features/auth/email-link';
import { validateNewPassword } from '@/features/auth/validation';
import { useForm } from '@/hooks/use-form';
import { t } from '@/i18n';
import { getSupabase } from '@/lib/supabase';
import { colors } from '@/theme';

/** Opened by the link in the reset email. */
export default function PasswortNeuScreen() {
  const link = useEmailLink();
  const [done, setDone] = useState(false);

  if (link === null) {
    return (
      <AuthLayout title={t.auth.resetTitle}>
        <ActivityIndicator color={colors.primary} accessibilityLabel={t.auth.linkChecking} />
      </AuthLayout>
    );
  }

  if (done) {
    return (
      <AuthLayout title={t.auth.resetDoneTitle}>
        <AppText>{t.auth.resetDoneBody}</AppText>
        <Button title={t.common.next} href="/" fullWidth />
      </AuthLayout>
    );
  }

  if (link !== 'signedIn') {
    const isOtherDevice = link === 'otherDevice';
    const title = isOtherDevice
      ? t.auth.resetOtherDeviceTitle
      : link === 'expired'
        ? t.auth.linkExpiredTitle
        : t.auth.linkFailedTitle;
    return (
      <AuthLayout title={title}>
        <AppText>
          {isOtherDevice ? t.auth.resetOtherDeviceBody : t.auth.resetLinkInvalidBody}
        </AppText>
        <Button title={t.auth.requestNewLink} href="/passwort-vergessen" fullWidth />
      </AuthLayout>
    );
  }

  return <NewPasswordForm onDone={() => setDone(true)} />;
}

function NewPasswordForm({ onDone }: { onDone: () => void }) {
  const form = useForm({
    initialValues: { password: '' },
    validate: (values) => ({ password: validateNewPassword(values.password) }),
    async onSubmit(values) {
      const supabase = getSupabase();
      if (!supabase) return t.auth.unavailable;
      try {
        await setNewPassword(supabase, values.password);
        onDone();
      } catch (error) {
        return errorMessage(error);
      }
    },
  });

  return (
    <AuthLayout title={t.auth.resetTitle} subtitle={t.auth.resetSubtitle}>
      <PasswordInput
        purpose="new"
        label={t.auth.newPassword}
        hint={t.auth.passwordHint}
        value={form.values.password}
        onChangeText={(password) => form.setValue('password', password)}
        error={form.errors.password}
        onSubmitEditing={form.submit}
      />
      {form.formError && <Notice tone="error" message={form.formError} />}
      <Button
        title={t.auth.resetAction}
        onPress={form.submit}
        loading={form.submitting}
        fullWidth
      />
    </AuthLayout>
  );
}
