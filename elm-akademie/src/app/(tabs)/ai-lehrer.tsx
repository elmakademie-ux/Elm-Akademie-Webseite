import { ComingSoon, Header, Screen } from '@/components/ui';
import { t } from '@/i18n';

export default function AiLehrerScreen() {
  return (
    <Screen>
      <Header title={t.aiLehrer.title} subtitle={t.aiLehrer.subtitle} />
      <ComingSoon
        icon="aiTeacher"
        title={t.aiLehrer.pendingTitle}
        body={t.aiLehrer.pendingBody}
        planned={t.aiLehrer.planned}
      />
    </Screen>
  );
}
