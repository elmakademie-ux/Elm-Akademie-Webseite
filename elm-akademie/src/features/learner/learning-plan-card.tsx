import { StyleSheet, View } from 'react-native';

import { AppText, Badge, Button, Card } from '@/components/ui';
import { t } from '@/i18n';
import { spacing } from '@/theme';

import { describePath, describeSchedule } from './choices';
import type { Learner } from './learner-api';

/** The learner's own target, goals and schedule on the dashboard. */
export function LearningPlanCard({ learner }: { learner: Learner }) {
  const path = describePath(learner);
  const schedule = describeSchedule(learner);

  return (
    <Card>
      <View style={styles.content}>
        <View style={styles.text}>
          <AppText variant="heading" headingLevel={2}>
            {t.plan.title}
          </AppText>
          {path && <AppText variant="subheading">{path}</AppText>}
        </View>
        <View style={styles.goals}>
          {learner.goals.map((goal) => (
            <Badge key={goal} label={t.goals[goal].title} />
          ))}
        </View>
        <AppText variant="small" color="textMuted">
          {schedule ?? t.plan.noSchedule}
        </AppText>
        <Button
          title={schedule ? t.profil.edit : t.plan.addSchedule}
          variant="secondary"
          href="/profil/bearbeiten"
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  text: { gap: spacing.xxs },
  goals: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
