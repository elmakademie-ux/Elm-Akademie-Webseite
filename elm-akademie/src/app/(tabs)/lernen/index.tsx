import { StyleSheet, View } from 'react-native';

import { AppText, Card, Grid, Header, IconTile, Screen } from '@/components/ui';
import { cefrLevels } from '@/features/learning/catalog';
import { ModuleGrid } from '@/features/learning/module-grid';
import { t } from '@/i18n';
import { spacing } from '@/theme';

export default function LernenScreen() {
  return (
    <Screen>
      <Header title={t.lernen.title} subtitle={t.lernen.subtitle} />
      <ModuleGrid />
      <Card href="/lernen/videos" accessibilityLabel={t.content.videos.card}>
        <View style={styles.level}>
          <IconTile name="video" />
          <AppText variant="subheading">{t.content.videos.title}</AppText>
          <AppText variant="small" color="textMuted">
            {t.content.videos.subtitle}
          </AppText>
        </View>
      </Card>

      <AppText variant="heading" headingLevel={2}>
        {t.lernen.levelsTitle}
      </AppText>
      <Grid columns={{ compact: 1, medium: 2, expanded: 4 }}>
        {cefrLevels.map((level) => (
          <Card key={level}>
            <View style={styles.level}>
              <AppText variant="title" color="primary" headingLevel={3}>
                {level}
              </AppText>
              <AppText variant="small" color="textMuted">
                {t.levels[level]}
              </AppText>
            </View>
          </Card>
        ))}
      </Grid>
    </Screen>
  );
}

const styles = StyleSheet.create({ level: { gap: spacing.xs } });
