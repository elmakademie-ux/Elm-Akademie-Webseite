import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import {
  AppText,
  Button,
  Card,
  ChoiceGroup,
  Grid,
  Header,
  Input,
  Notice,
  Screen,
} from '@/components/ui';
import { errorMessage } from '@/features/auth/auth-errors';
import { useAuth, useLearner } from '@/features/auth/auth-provider';
import { validateName } from '@/features/auth/validation';
import {
  currentLevelChoices,
  goalChoices,
  minutesChoices,
  targetLevelChoices,
  weekdayChoices,
} from '@/features/learner/choices';
import { updateLearner, type Learner } from '@/features/learner/learner-api';
import { isTargetAllowed } from '@/features/learner/options';
import { useForm } from '@/hooks/use-form';
import { t } from '@/i18n';
import { getSupabase } from '@/lib/supabase';
import { spacing } from '@/theme';

export default function ProfilBearbeitenScreen() {
  const learner = useLearner();

  return (
    <Screen>
      <Header title={t.profil.edit} subtitle={t.profil.editSubtitle} backHref="/profil" />
      {learner ? <ProfileForm learner={learner} /> : <Notice message={t.auth.preview} />}
    </Screen>
  );
}

function ProfileForm({ learner }: { learner: Learner }) {
  const router = useRouter();
  const { reload } = useAuth();

  const form = useForm({
    initialValues: {
      fullName: learner.fullName ?? '',
      currentLevel: learner.currentLevel,
      targetLevel: learner.targetLevel,
      goals: learner.goals,
      studyDays: learner.studyDays,
      minutesPerDay: learner.minutesPerDay,
    },
    validate: ({ fullName, currentLevel, targetLevel, goals }) => ({
      fullName: validateName(fullName),
      currentLevel: currentLevel ? undefined : t.validation.currentLevelRequired,
      targetLevel: !targetLevel
        ? t.validation.targetLevelRequired
        : isTargetAllowed(targetLevel, currentLevel)
          ? undefined
          : t.validation.targetBelowCurrent,
      goals: goals.length > 0 ? undefined : t.validation.goalRequired,
    }),
    async onSubmit({ currentLevel, targetLevel, ...values }) {
      const supabase = getSupabase();
      if (!supabase || !currentLevel || !targetLevel) return t.authErrors.unknown;
      try {
        await updateLearner(supabase, { ...values, currentLevel, targetLevel });
      } catch (error) {
        return errorMessage(error);
      }
      await reload();
      router.dismissTo('/profil');
    },
  });

  const { values, errors, setValue } = form;
  return (
    <>
      <Grid columns={{ compact: 1, medium: 1, expanded: 2 }}>
        <Card>
          <View style={styles.section}>
            <AppText variant="heading" headingLevel={2}>
              {t.profil.personalTitle}
            </AppText>
            <Input
              label={t.auth.fullName}
              value={values.fullName}
              onChangeText={(fullName) => setValue('fullName', fullName)}
              error={errors.fullName}
              autoComplete="name"
              textContentType="name"
            />
            <Input
              label={t.profil.email}
              value={learner.email ?? ''}
              hint={t.profil.emailHint}
              editable={false}
            />
          </View>
        </Card>
        <Card>
          <View style={styles.section}>
            <AppText variant="heading" headingLevel={2}>
              {t.profil.schedule}
            </AppText>
            <ChoiceGroup
              label={t.profil.studyDays}
              hint={t.profil.optional}
              layout="chips"
              multiple
              choices={weekdayChoices}
              value={values.studyDays}
              onChange={(days) => setValue('studyDays', days)}
            />
            <ChoiceGroup
              label={t.profil.minutesPerDay}
              hint={t.profil.optional}
              layout="chips"
              choices={minutesChoices}
              value={values.minutesPerDay}
              onChange={(minutes) => setValue('minutesPerDay', minutes)}
            />
          </View>
        </Card>
        <Card>
          <ChoiceGroup
            label={t.profil.currentLevel}
            choices={currentLevelChoices}
            value={values.currentLevel}
            onChange={(level) => setValue('currentLevel', level)}
            error={errors.currentLevel}
          />
        </Card>
        <Card>
          <ChoiceGroup
            label={t.profil.targetLevel}
            choices={targetLevelChoices(values.currentLevel)}
            value={values.targetLevel}
            onChange={(level) => setValue('targetLevel', level)}
            error={errors.targetLevel}
          />
        </Card>
        <Card>
          <ChoiceGroup
            label={t.profil.goals}
            hint={t.onboarding.goalBody}
            multiple
            choices={goalChoices}
            value={values.goals}
            onChange={(goals) => setValue('goals', goals)}
            error={errors.goals}
          />
        </Card>
      </Grid>
      {form.formError && <Notice tone="error" message={form.formError} />}
      <Button title={t.common.save} onPress={form.submit} loading={form.submitting} />
    </>
  );
}

const styles = StyleSheet.create({ section: { gap: spacing.md } });
