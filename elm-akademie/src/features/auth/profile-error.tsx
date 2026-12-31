import { useState } from 'react';

import { AppText, Button } from '@/components/ui';
import { t } from '@/i18n';

import { AuthLayout } from './auth-layout';
import { useAuth } from './auth-provider';

/** The learner is signed in, but the profile could not be loaded. */
export function ProfileError() {
  const { reload, signOut } = useAuth();
  const [loading, setLoading] = useState(false);

  async function retry() {
    setLoading(true);
    await reload();
    setLoading(false);
  }

  return (
    <AuthLayout title={t.auth.profileErrorTitle}>
      <AppText>{t.auth.profileErrorBody}</AppText>
      <Button title={t.common.retry} onPress={retry} loading={loading} fullWidth />
      <Button title={t.profil.signOut} variant="ghost" onPress={signOut} fullWidth />
    </AuthLayout>
  );
}
