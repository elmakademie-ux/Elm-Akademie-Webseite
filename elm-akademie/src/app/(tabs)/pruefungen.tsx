import { StyleSheet, View } from 'react-native';

import { AppText, Card, ComingSoon, Grid, Header, IconTile, Screen } from '@/components/ui';
import { learningModules } from '@/features/learning/catalog';
import { t } from '@/i18n';
import { spacing } from '@/theme';

const examParts = learningModules.filter(
  (module): module is Extract<typeof module, { id: keyof typeof t.pruefungen.parts }> =>
    module.id in t.pruefungen.parts,
);

export default function PruefungenScreen() {
  return (
    <Screen>
      <Header title={t.pruefungen.title} subtitle={t.pruefungen.subtitle} />
      <ComingSoon icon="exams" title={t.pruefungen.pendingTitle} body={t.pruefungen.pendingBody} />

      <Card href="/lernen/schreiben" accessibilityLabel={t.content.examWriting}>
        <AppText variant="subheading">{t.content.examWriting}</AppText>
      </Card>

      <AppText variant="heading" headingLevel={2}>
        {t.pruefungen.partsTitle}
      </AppText>
      <Grid columns={{ compact: 1, medium: 2, expanded: 4 }}>
        {examParts.map(({ id, icon }) => (
          <Card key={id}>
            <View style={styles.part}>
              <IconTile name={icon} />
              <AppText variant="subheading" headingLevel={3}>
                {t.modules[id].title}
              </AppText>
              <AppText variant="small" color="textMuted">
                {t.pruefungen.parts[id]}
              </AppText>
            </View>
          </Card>
        ))}
      </Grid>
    </Screen>
  );
}

const styles = StyleSheet.create({ part: { gap: spacing.xs } });
