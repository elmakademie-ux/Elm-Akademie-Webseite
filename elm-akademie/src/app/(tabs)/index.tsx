import { StyleSheet, View } from 'react-native';

import {
  AppText,
  Badge,
  Button,
  Card,
  Header,
  IconTile,
  Notice,
  Screen,
  type IconName,
} from '@/components/ui';
import { useAuth, useLearner } from '@/features/auth/auth-provider';
import { describePath } from '@/features/learner/choices';
import { LearningPlanCard } from '@/features/learner/learning-plan-card';
import { LevelStairs } from '@/features/learning/level-stairs';
import { ModuleGrid } from '@/features/learning/module-grid';
import { ProgressCard } from '@/features/progress/progress-card';
import { useLearningProgress } from '@/features/progress/use-learning-progress';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { t } from '@/i18n';
import { spacing } from '@/theme';

export default function HomeScreen() {
  const breakpoint = useBreakpoint();
  const { status } = useAuth();
  const progress = useLearningProgress();
  const learner = useLearner();
  const path = learner && describePath(learner);
  const isWide = breakpoint === 'expanded';

  return (
    <Screen>
      {status === 'unconfigured' && <Notice message={t.auth.preview} />}
      <Header
        title={learner?.fullName ? t.home.titleNamed(learner.fullName) : t.home.title}
        subtitle={t.home.subtitle}
      />

      <Card variant="brand">
        <View style={[styles.hero, breakpoint !== 'compact' && styles.heroWide]}>
          <View style={styles.heroText}>
            <AppText variant="title" headingLevel={2} color="textOnPrimary">
              {path ?? t.home.heroTitle}
            </AppText>
            <AppText color="textOnPrimary">{t.home.heroBody}</AppText>
            <View style={styles.heroAction}>
              <Button
                title={t.home.heroAction}
                href="/lernen"
                variant="onBrand"
                icon="forward"
                iconPosition="end"
              />
            </View>
          </View>
          <View style={styles.heroStairs}>
            <LevelStairs target={learner?.targetLevel ?? undefined} />
          </View>
        </View>
      </Card>

      <View style={[styles.columns, isWide && styles.columnsWide]}>
        <View style={[styles.section, isWide && styles.main]}>
          <AppText variant="heading" headingLevel={2}>
            {t.home.modulesTitle}
          </AppText>
          <ModuleGrid columns={{ compact: 2, medium: 3, expanded: 2 }} />
        </View>

        <View style={[styles.aside, isWide && styles.asideWide]}>
          {learner && <LearningPlanCard learner={learner} />}
          <ProgressCard progress={progress} />
          <FeatureCard
            icon="aiTeacher"
            title={t.aiLehrer.title}
            body={t.home.aiBody}
            href="/ai-lehrer"
          />
          <FeatureCard
            icon="exams"
            title={t.pruefungen.title}
            body={t.home.examsBody}
            href="/pruefungen"
          />
        </View>
      </View>
    </Screen>
  );
}

type FeatureCardProps = {
  icon: IconName;
  title: string;
  body: string;
  href: '/ai-lehrer' | '/pruefungen';
};

function FeatureCard({ icon, title, body, href }: FeatureCardProps) {
  return (
    <Card href={href} accessibilityLabel={`${title}. ${t.common.inPreparation}. ${body}`}>
      <View style={styles.feature}>
        <IconTile name={icon} />
        <View style={styles.featureText}>
          <AppText variant="subheading">{title}</AppText>
          <AppText variant="small" color="textMuted">
            {body}
          </AppText>
          <View style={styles.featureBadge}>
            <Badge label={t.common.inPreparation} />
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.xl },
  heroWide: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  heroText: { flexShrink: 1, maxWidth: 480, gap: spacing.sm },
  heroAction: { paddingTop: spacing.xs },
  // The steps stand on the lower edge of the card.
  heroStairs: { flexGrow: 1, maxWidth: 304, marginBottom: -spacing.lg },
  columns: { gap: spacing.lg },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  section: { gap: spacing.md },
  main: { flex: 5 },
  aside: { gap: spacing.md },
  asideWide: { flex: 3 },
  feature: { flexDirection: 'row', gap: spacing.md },
  featureText: { flex: 1, gap: spacing.xxs },
  featureBadge: { flexDirection: 'row', paddingTop: spacing.xs },
});
