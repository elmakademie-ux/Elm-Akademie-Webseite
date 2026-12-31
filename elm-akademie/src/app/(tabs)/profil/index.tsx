import Constants from 'expo-constants';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Grid, Header, Notice, Screen } from '@/components/ui';
import { useAuth, useLearner } from '@/features/auth/auth-provider';
import { currentLevelTitle, describeSchedule } from '@/features/learner/choices';
import { DetailList } from '@/features/learner/detail-list';
import type { Learner } from '@/features/learner/learner-api';
import { t } from '@/i18n';
import { spacing } from '@/theme';

export default function ProfilScreen() {
  const learner = useLearner();
  const { signOut } = useAuth();

  return (
    <Screen>
      <Header title={t.profil.title} subtitle={t.profil.subtitle} />
      {learner ? (
        <>
          <ProfileDetails learner={learner} />
          <View style={styles.signOut}>
            <Button title={t.profil.signOut} variant="secondary" onPress={signOut} />
            <AppText variant="small" color="textMuted">
              {t.profil.signOutHint}
            </AppText>
          </View>
        </>
      ) : (
        <Notice message={t.auth.preview} />
      )}
      <AppText variant="small" color="textMuted">
        {t.profil.version} {Constants.expoConfig?.version}
      </AppText>
    </Screen>
  );
}

function ProfileDetails({ learner }: { learner: Learner }) {
  return (
    <Grid columns={{ compact: 1, medium: 1, expanded: 2 }}>
      <Card>
        <View style={styles.section}>
          <AppText variant="heading" headingLevel={2}>
            {t.profil.personalTitle}
          </AppText>
          <DetailList
            items={[
              { label: t.profil.fullName, value: learner.fullName },
              { label: t.profil.email, value: learner.email },
              {
                label: t.profil.memberSince,
                value: learner.createdAt.toLocaleDateString('de-DE', { dateStyle: 'long' }),
              },
            ]}
          />
        </View>
      </Card>
      <Card>
        <View style={styles.section}>
          <AppText variant="heading" headingLevel={2}>
            {t.profil.planTitle}
          </AppText>
          <DetailList
            items={[
              {
                label: t.profil.currentLevel,
                value: learner.currentLevel && currentLevelTitle(learner.currentLevel),
              },
              { label: t.profil.targetLevel, value: learner.targetLevel },
              {
                label: t.profil.goals,
                value: learner.goals.map((goal) => t.goals[goal].title).join(', '),
              },
              { label: t.profil.schedule, value: describeSchedule(learner) },
            ]}
          />
          <Button title={t.profil.edit} href="/profil/bearbeiten" />
        </View>
      </Card>
    </Grid>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  signOut: { gap: spacing.xs },
});
