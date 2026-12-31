import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { BrandMark } from '@/components/brand/brand-mark';
import { AppText, Button, Card, ChoiceGroup, Notice, Screen } from '@/components/ui';
import { PageTitle } from '@/components/ui/page-title';
import { errorMessage } from '@/features/auth/auth-errors';
import { useAuth, useLearner } from '@/features/auth/auth-provider';
import {
  currentLevelChoices,
  currentLevelTitle,
  goalChoices,
  targetLevelChoices,
} from '@/features/learner/choices';
import { DetailList } from '@/features/learner/detail-list';
import { completeOnboarding } from '@/features/learner/learner-api';
import { isTargetAllowed, type CurrentLevel, type LearningGoal } from '@/features/learner/options';
import type { CefrLevel } from '@/features/learning/catalog';
import { t } from '@/i18n';
import { getSupabase } from '@/lib/supabase';
import { colors, radius, spacing } from '@/theme';

type Step = {
  title: string;
  body: string;
  content?: ReactNode;
  /** The message to show when the learner continues without an answer. */
  missing?: string;
};

export default function OnboardingScreen() {
  const { reload, signOut } = useAuth();
  const learner = useLearner();
  const [stepIndex, setStepIndex] = useState(0);
  const [currentLevel, setCurrentLevel] = useState<CurrentLevel | null>(null);
  const [targetLevel, setTargetLevel] = useState<CefrLevel | null>(null);
  const [goals, setGoals] = useState<LearningGoal[]>([]);
  const [showMissing, setShowMissing] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);

  function changeCurrentLevel(level: CurrentLevel) {
    setCurrentLevel(level);
    if (targetLevel && !isTargetAllowed(targetLevel, level)) setTargetLevel(null);
  }

  const steps: Step[] = [
    {
      title: learner?.fullName
        ? t.onboarding.welcomeTitleNamed(learner.fullName)
        : t.onboarding.welcomeTitle,
      body: t.onboarding.welcomeBody,
    },
    {
      title: t.onboarding.currentTitle,
      body: t.onboarding.currentBody,
      missing: currentLevel ? undefined : t.validation.currentLevelRequired,
      content: (
        <ChoiceGroup
          label={t.onboarding.currentTitle}
          hideLabel
          choices={currentLevelChoices}
          value={currentLevel}
          onChange={changeCurrentLevel}
        />
      ),
    },
    {
      title: t.onboarding.targetTitle,
      body: t.onboarding.targetBody,
      missing: targetLevel ? undefined : t.validation.targetLevelRequired,
      content: (
        <ChoiceGroup
          label={t.onboarding.targetTitle}
          hideLabel
          choices={targetLevelChoices(currentLevel)}
          value={targetLevel}
          onChange={setTargetLevel}
        />
      ),
    },
    {
      title: t.onboarding.goalTitle,
      body: t.onboarding.goalBody,
      missing: goals.length > 0 ? undefined : t.validation.goalRequired,
      content: (
        <ChoiceGroup
          label={t.onboarding.goalTitle}
          hideLabel
          multiple
          choices={goalChoices}
          value={goals}
          onChange={setGoals}
        />
      ),
    },
    {
      title: t.onboarding.reviewTitle,
      body: t.onboarding.reviewBody,
      content: (
        <DetailList
          items={[
            {
              label: t.profil.currentLevel,
              value: currentLevel && currentLevelTitle(currentLevel),
            },
            { label: t.profil.targetLevel, value: targetLevel },
            { label: t.profil.goals, value: goals.map((goal) => t.goals[goal].title).join(', ') },
          ]}
        />
      ),
    },
  ];

  const step = steps[stepIndex];
  const isLast = stepIndex === steps.length - 1;

  const error = saveError ?? (showMissing ? step.missing : undefined);

  function goTo(index: number) {
    setShowMissing(false);
    setSaveError(undefined);
    setStepIndex(index);
  }

  async function save() {
    const supabase = getSupabase();
    if (!supabase || !currentLevel || !targetLevel) return;
    setSaving(true);
    setSaveError(undefined);
    try {
      await completeOnboarding(supabase, { currentLevel, targetLevel, goals });
      // The dashboard opens by itself once the saved profile is loaded.
      await reload();
    } catch (problem) {
      setSaveError(errorMessage(problem));
      setSaving(false);
    }
  }

  function next() {
    if (isLast) void save();
    else if (step.missing) setShowMissing(true);
    else goTo(stepIndex + 1);
  }

  return (
    <Screen>
      <PageTitle title={t.onboarding.title} />
      <View style={styles.column}>
        <View style={styles.top}>
          <BrandMark />
          <AppText variant="label" color="textMuted">
            {t.onboarding.step(stepIndex + 1, steps.length)}
          </AppText>
          <View style={styles.signOut}>
            <Button title={t.profil.signOut} variant="ghost" onPress={signOut} />
          </View>
        </View>
        <View style={styles.segments} aria-hidden>
          {steps.map(({ title }, index) => (
            <View key={title} style={[styles.segment, index <= stepIndex && styles.segmentDone]} />
          ))}
        </View>

        <Card>
          <View style={styles.content}>
            <View style={styles.heading}>
              <AppText variant="title" headingLevel={1}>
                {step.title}
              </AppText>
              <AppText color="textMuted">{step.body}</AppText>
            </View>
            {step.content}
            {error && <Notice tone="error" message={error} />}
            <View style={styles.actions}>
              {stepIndex > 0 && (
                <Button
                  title={t.common.back}
                  variant="secondary"
                  disabled={saving}
                  onPress={() => goTo(stepIndex - 1)}
                />
              )}
              <Button
                title={
                  isLast
                    ? t.onboarding.finish
                    : stepIndex === 0
                      ? t.onboarding.start
                      : t.common.next
                }
                loading={saving}
                onPress={next}
              />
            </View>
          </View>
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  column: { width: '100%', maxWidth: 640, alignSelf: 'center', gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  signOut: { marginStart: 'auto' },
  segments: { flexDirection: 'row', gap: spacing.xxs },
  segment: { flex: 1, height: 6, borderRadius: radius.pill, backgroundColor: colors.border },
  segmentDone: { backgroundColor: colors.primary },
  content: { gap: spacing.lg },
  heading: { gap: spacing.xs },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
