import { useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';

import { Button, ComingSoon, Header, Screen } from '@/components/ui';
import { DailyRoutineContent } from '@/features/content/daily-routine-content';
import { VocabularyContent } from '@/features/content/vocabulary-content';
import { WritingContent } from '@/features/content/writing-content';
import { findLearningModule, type LearningModuleId } from '@/features/learning/catalog';
import { t } from '@/i18n';

/** Modules that already have lessons. All others show the "in preparation" card. */
const content: Partial<Record<LearningModuleId, () => ReactNode>> = {
  wortschatz: () => <VocabularyContent />,
  lesen: () => <DailyRoutineContent />,
  schreiben: () => <WritingContent />,
};

export default function LernbereichScreen() {
  const { modul } = useLocalSearchParams<{ modul: string }>();
  const learningModule = findLearningModule(modul);

  if (!learningModule) {
    return (
      <Screen>
        <Header title={t.lernen.notFoundTitle} />
        <Button title={t.lernen.allModules} href="/lernen" />
      </Screen>
    );
  }

  const text = t.modules[learningModule.id];
  const lessons = content[learningModule.id];
  return (
    <Screen>
      <Header title={text.title} subtitle={text.description} backHref="/lernen" />
      {lessons ? (
        lessons()
      ) : (
        <ComingSoon
          icon={learningModule.icon}
          title={t.lernen.pendingTitle}
          body={t.lernen.pendingBody}
          planned={text.planned}
        />
      )}
    </Screen>
  );
}
