import { useState } from 'react';

import { Button, Input, Notice, TextLink } from '@/components/ui';
import { requestPasswordReset } from '@/features/auth/auth-api';
import { errorMessage } from '@/features/auth/auth-errors';
import { AuthLayout } from '@/features/auth/auth-layout';
import { useAuth } from '@/features/auth/auth-provider';
import { CheckEmail } from '@/features/auth/check-email';
import { validateEmail } from '@/features/auth/validation';
import { useForm } from '@/hooks/use-form';
import { t } from '@/i18n';
import { getSupabase } from '@/lib/supabase';

export default function PasswortVergessenScreen() {
  const [sentTo, setSentTo] = useState<string>();

  return sentTo ? (
    <CheckEmail kind="reset" email={sentTo} onChangeEmail={() => setSentTo(undefined)} />
  ) : (
    <ForgotPasswordForm onSent={setSentTo} />
  );
}

function ForgotPasswordForm({ onSent }: { onSent: (email: string) => void }) {
  const { status } = useAuth();

  const form = useForm({
    initialValues: { email: '' },
    validate: (values) => ({ email: validateEmail(values.email) }),
    async onSubmit(values) {
      const supabase = getSupabase();
      if (!supabase) return t.auth.unavailable;
      try {
        await requestPasswordReset(supabase, values.email);
        onSent(values.email.trim());
      } catch (error) {
        return errorMessage(error);
      }
    },
  });

  return (
    <AuthLayout title={t.auth.forgotTitle} subtitle={t.auth.forgotSubtitle}>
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
        onSubmitEditing={form.submit}
      />
      {form.formError && <Notice tone="error" message={form.formError} />}
      <Button
        title={t.auth.forgotAction}
        onPress={form.submit}
        loading={form.submitting}
        disabled={status === 'unconfigured'}
        fullWidth
      />
      <TextLink title={t.auth.toLogin} href="/anmelden" />
    </AuthLayout>
  );
}
