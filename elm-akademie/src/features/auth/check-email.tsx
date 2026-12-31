import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, IconTile, Notice } from '@/components/ui';
import { t } from '@/i18n';
import { getSupabase } from '@/lib/supabase';
import { spacing } from '@/theme';

import { requestPasswordReset, resendConfirmation } from './auth-api';
import { errorMessage } from './auth-errors';
import { AuthLayout } from './auth-layout';

/** Supabase sends at most one email per minute to the same address. */
const WAIT_SECONDS = 60;

type CheckEmailProps = {
  kind: 'confirm' | 'reset';
  email: string;
  /** Goes back to the form. */
  onChangeEmail: () => void;
  /** False when no email was sent just now, so a new one can be requested at once. */
  justSent?: boolean;
};

/** Shown after an email was sent. It never says whether an account exists. */
export function CheckEmail({ kind, email, onChangeEmail, justSent = true }: CheckEmailProps) {
  const [secondsLeft, setSecondsLeft] = useState(justSent ? WAIT_SECONDS : 0);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ tone: 'info' | 'error'; message: string }>();
  const isConfirm = kind === 'confirm';

  useEffect(() => {
    if (secondsLeft === 0) return;
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  async function resend() {
    const supabase = getSupabase();
    if (!supabase) return;
    setSending(true);
    setResult(undefined);
    try {
      await (isConfirm ? resendConfirmation : requestPasswordReset)(supabase, email);
      setResult({ tone: 'info', message: t.auth.resent });
      setSecondsLeft(WAIT_SECONDS);
    } catch (error) {
      setResult({ tone: 'error', message: errorMessage(error) });
    }
    setSending(false);
  }

  return (
    <AuthLayout title={t.auth.checkEmailTitle}>
      <IconTile name="email" />
      <View style={styles.text}>
        <AppText>{isConfirm ? t.auth.confirmSent(email) : t.auth.resetSent(email)}</AppText>
        <AppText variant="small" color="textMuted">
          {isConfirm ? t.auth.confirmHint : t.auth.resetHint}
        </AppText>
      </View>
      {result && <Notice {...result} />}
      <View style={styles.actions}>
        <Button title={t.auth.toLogin} href="/anmelden" fullWidth />
        <Button
          title={secondsLeft > 0 ? t.auth.resendIn(secondsLeft) : t.auth.resend}
          variant="secondary"
          disabled={secondsLeft > 0}
          loading={sending}
          onPress={resend}
          fullWidth
        />
        <Button title={t.auth.otherEmail} variant="ghost" onPress={onChangeEmail} fullWidth />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  text: { gap: spacing.sm },
  actions: { gap: spacing.xs },
});
