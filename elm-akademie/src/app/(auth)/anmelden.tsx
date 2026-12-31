import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Input, Notice, PasswordInput, TextLink } from '@/components/ui';
import { signIn } from '@/features/auth/auth-api';
import { errorCode, errorMessage } from '@/features/auth/auth-errors';
import { AuthLayout } from '@/features/auth/auth-layout';
import { useAuth } from '@/features/auth/auth-provider';
import { CheckEmail } from '@/features/auth/check-email';
import { validateEmail, validatePassword } from '@/features/auth/validation';
import { useForm } from '@/hooks/use-form';
import { t } from '@/i18n';
import { getSupabase } from '@/lib/supabase';
import { spacing } from '@/theme';

export default function AnmeldenScreen() {
  const { status } = useAuth();
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string>();

  const form = useForm({
    initialValues: { email: '', password: '' },
    validate: (values) => ({
      email: validateEmail(values.email),
      password: validatePassword(values.password),
    }),
    async onSubmit(values) {
      const supabase = getSupabase();
      if (!supabase) return t.auth.unavailable;
      try {
        await signIn(supabase, values);
      } catch (error) {
        if (errorCode(error) === 'email_not_confirmed') setUnconfirmedEmail(values.email.trim());
        return errorMessage(error);
      }
    },
  });

  if (unconfirmedEmail) {
    return (
      <CheckEmail
        kind="confirm"
        email={unconfirmedEmail}
        justSent={false}
        onChangeEmail={() => setUnconfirmedEmail(undefined)}
      />
    );
  }

  return (
    <AuthLayout title={t.auth.loginTitle} subtitle={t.auth.loginSubtitle}>
      <View style={styles.fields}>
        <Input
          label={t.auth.email}
          value={form.values.email}
          onChangeText={(email) => form.setValue('email', email)}
          error={form.errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="username"
        />
        <PasswordInput
          purpose="current"
          label={t.auth.password}
          value={form.values.password}
          onChangeText={(password) => form.setValue('password', password)}
          error={form.errors.password}
          onSubmitEditing={form.submit}
        />
        <TextLink title={t.auth.forgotLink} href="/passwort-vergessen" />
      </View>
      {form.formError && <Notice tone="error" message={form.formError} />}
      <Button
        title={t.auth.loginAction}
        onPress={form.submit}
        loading={form.submitting}
        disabled={status === 'unconfigured'}
        fullWidth
      />
      <View style={styles.footer}>
        <AppText variant="small" color="textMuted">
          {t.auth.noAccount}
        </AppText>
        <TextLink title={t.auth.registerAction} href="/registrieren" />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  fields: { gap: spacing.md },
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
});
