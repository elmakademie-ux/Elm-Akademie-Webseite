import { StyleSheet, View } from 'react-native';

import { AppText, Card, Grid, IconTile } from '@/components/ui';
import { t } from '@/i18n';
import { spacing } from '@/theme';

import { learningModules } from './catalog';

type ModuleGridProps = { columns?: { compact: number; medium: number; expanded: number } };

export function ModuleGrid({ columns = { compact: 2, medium: 3, expanded: 3 } }: ModuleGridProps) {
  return (
    <Grid columns={columns}>
      {learningModules.map(({ id, icon }) => (
        <Card
          key={id}
          href={{ pathname: '/lernen/[modul]', params: { modul: id } }}
          accessibilityLabel={`${t.modules[id].title}. ${t.modules[id].description}`}>
          <View style={styles.content}>
            <IconTile name={icon} />
            <View style={styles.text}>
              <AppText variant="subheading">{t.modules[id].title}</AppText>
              <AppText variant="small" color="textMuted">
                {t.modules[id].description}
              </AppText>
            </View>
          </View>
        </Card>
      ))}
    </Grid>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  text: { gap: spacing.xxs },
});
