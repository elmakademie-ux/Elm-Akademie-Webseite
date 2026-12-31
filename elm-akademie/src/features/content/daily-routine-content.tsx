import { StyleSheet, View } from 'react-native';

import { AppText, Badge, Card } from '@/components/ui';
import { t } from '@/i18n';
import { spacing } from '@/theme';

import { dailyRoutine } from './data';

export function DailyRoutineContent() {
  const text = t.content.daily;
  return (
    <>
      <View style={styles.title}>
        <AppText variant="heading" headingLevel={2}>
          {text.title}
        </AppText>
        <Badge label="A1" />
      </View>
      {dailyRoutine.map((step) => (
        <Card key={step.time}>
          <View style={styles.step}>
            <AppText variant="title" color="primary">
              {step.time}
            </AppText>
            <AppText variant="small" color="textMuted">
              {step.spoken}
            </AppText>
            <AppText>{step.sentence}</AppText>
            <AppText variant="caption" color="textMuted">
              {text.verb(step.verb)}
            </AppText>
          </View>
        </Card>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  title: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  step: { gap: spacing.xxs },
});
