import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Input, Notice, PasswordInput, TextLink } from '@/components/ui';
import { signUp } from '@/features/auth/auth-api';
import { errorMessage } from '@/features/auth/auth-errors';
import { AuthLayout } from '@/features/auth/auth-layout';
import { useAuth } from '@/features/auth/auth-provider';
import { CheckEmail } from '@/features/auth/check-email';
import { validateEmail, validateName, validateNewPassword } from '@/features/auth/validation';
import { useForm } from '@/hooks/use-form';
import { t } from '@/i18n';
import { getSupabase } from '@/lib/supabase';
import { spacing } from '@/theme';

export default function RegistrierenScreen() {
  const [sentTo, setSentTo] = useState<string>();

  return sentTo ? (
    <CheckEmail kind="confirm" email={sentTo} onChangeEmail={() => setSentTo(undefined)} />
  ) : (
    <RegistrationForm onSent={setSentTo} />
  );
}

function RegistrationForm({ onSent }: { onSent: (email: string) => void }) {
  const { status } = useAuth();

  const form = useForm({
    initialValues: { fullName: '', email: '', password: '' },
    validate: (values) => ({
      fullName: validateName(values.fullName),
      email: validateEmail(values.email),
      password: validateNewPassword(values.password),
    }),
    async onSubmit(values) {
      const supabase = getSupabase();
      if (!supabase) return t.auth.unavailable;
      try {
        const { needsConfirmation } = await signUp(supabase, values);
        if (needsConfirmation) onSent(values.email.trim());
      } catch (error) {
        return errorMessage(error);
      }
    },
  });

  return (
    <AuthLayout title={t.auth.registerTitle} subtitle={t.auth.registerSubtitle}>
      <View style={styles.fields}>
        <Input
          label={t.auth.fullName}
          value={form.values.fullName}
          onChangeText={(fullName) => form.setValue('fullName', fullName)}
          error={form.errors.fullName}
          autoComplete="name"
          textContentType="name"
        />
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
          purpose="new"
          label={t.auth.password}
          hint={t.auth.passwordHint}
          value={form.values.password}
          onChangeText={(password) => form.setValue('password', password)}
          error={form.errors.password}
          onSubmitEditing={form.submit}
        />
      </View>
      {form.formError && <Notice tone="error" message={form.formError} />}
      <Button
        title={t.auth.registerAction}
        onPress={form.submit}
        loading={form.submitting}
        disabled={status === 'unconfigured'}
        fullWidth
      />
      <View style={styles.footer}>
        <AppText variant="small" color="textMuted">
          {t.auth.hasAccount}
        </AppText>
        <TextLink title={t.auth.loginAction} href="/anmelden" />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  fields: { gap: spacing.md },
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
});
