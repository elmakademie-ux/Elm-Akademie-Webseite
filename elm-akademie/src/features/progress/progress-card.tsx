import { StyleSheet, View } from 'react-native';

import { AppText, Card, ProgressBar } from '@/components/ui';
import { cefrLevels } from '@/features/learning/catalog';
import { t } from '@/i18n';
import { spacing } from '@/theme';

import type { LearningProgress } from './use-learning-progress';

export function ProgressCard({ progress }: { progress: LearningProgress | null }) {
  return (
    <Card>
      <View style={styles.content}>
        <AppText variant="heading" headingLevel={2}>
          {t.progress.title}
        </AppText>
        {progress === null && (
          <AppText variant="small" color="textMuted">
            {t.progress.empty}
          </AppText>
        )}
        {cefrLevels.map((level) => (
          <ProgressBar key={level} label={level} value={progress?.[level] ?? null} />
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({ content: { gap: spacing.md } });
