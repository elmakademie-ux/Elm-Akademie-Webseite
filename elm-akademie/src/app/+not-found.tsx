import { AppText, Button, Header, Screen } from '@/components/ui';
import { t } from '@/i18n';

export default function NotFoundScreen() {
  return (
    <Screen>
      <Header title={t.notFound.title} />
      <AppText color="textMuted">{t.notFound.body}</AppText>
      <Button title={t.notFound.action} href="/" />
    </Screen>
  );
}
