import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Badge, Button, Card } from '@/components/ui';
import { t } from '@/i18n';
import { colors, radius, spacing } from '@/theme';

import type { ChatFeedback, Mistake } from './types';

export function MistakeItem({ mistake }: { mistake: Mistake }) {
  const text = t.aiLehrer.feedback;
  return (
    <View style={styles.mistake}>
      <Badge label={text.categories[mistake.category]} />
      <AppText variant="small">
        <AppText variant="small" color="textMuted">{`${text.original}: `}</AppText>
        {mistake.original}
      </AppText>
      <AppText variant="small">
        <AppText variant="small" color="primaryPressed">{`${text.corrected}: `}</AppText>
        {mistake.corrected}
      </AppText>
      {mistake.explanation !== '' && (
        <AppText variant="small" color="textMuted">
          {mistake.explanation}
        </AppText>
      )}
    </View>
  );
}

/** Corrections, examples and an exercise from the teacher. Renders nothing if there is none. */
export function FeedbackCard({ feedback }: { feedback: ChatFeedback }) {
  const [solutions, setSolutions] = useState(false);
  const text = t.aiLehrer.feedback;
  const { corrections, examples, exercise } = feedback;
  if (corrections.length === 0 && examples.length === 0 && !exercise) return null;

  return (
    <Card>
      <View style={styles.stack}>
        {corrections.length > 0 && (
          <View style={styles.stack}>
            <AppText variant="label" headingLevel={3}>
              {text.correction}
            </AppText>
            {corrections.map((mistake) => (
              <MistakeItem key={`${mistake.original}-${mistake.corrected}`} mistake={mistake} />
            ))}
          </View>
        )}
        {examples.length > 0 && (
          <View style={styles.stack}>
            <AppText variant="label" headingLevel={3}>
              {text.examples}
            </AppText>
            {examples.map((example) => (
              <AppText key={example} variant="small">{`• ${example}`}</AppText>
            ))}
          </View>
        )}
        {exercise && (
          <View style={styles.stack}>
            <AppText variant="label" headingLevel={3}>
              {text.exercise}
            </AppText>
            <AppText variant="small">{exercise.instruction}</AppText>
            {exercise.items.map((item, index) => (
              <View key={item} style={styles.item}>
                <AppText variant="small">{`${index + 1}. ${item}`}</AppText>
                {solutions && exercise.solutions[index] !== undefined && (
                  <AppText
                    variant="small"
                    color="primaryPressed">{`→ ${exercise.solutions[index]}`}</AppText>
                )}
              </View>
            ))}
            <Button
              title={solutions ? text.hideSolutions : text.showSolutions}
              variant="secondary"
              onPress={() => setSolutions((value) => !value)}
            />
          </View>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.xs },
  item: { gap: spacing.xxs },
  mistake: {
    gap: spacing.xxs,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    alignItems: 'flex-start',
  },
});
