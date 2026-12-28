import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { spacing } from '@/theme';

import { AppText } from './app-text';
import { Badge } from './badge';
import { Card } from './card';
import { Icon, IconTile, type IconName } from './icon';

type ComingSoonProps = {
  icon: IconName;
  title: string;
  body: string;
  planned?: readonly string[];
  action?: ReactNode;
};

/** States plainly that a feature does not exist yet and what is planned. */
export function ComingSoon({ icon, title, body, planned, action }: ComingSoonProps) {
  return (
    <Card>
      <View style={styles.content}>
        <View style={styles.top}>
          <IconTile name={icon} />
          <Badge label={t.common.inPreparation} />
        </View>
        <View style={styles.text}>
          <AppText variant="heading" headingLevel={2}>
            {title}
          </AppText>
          <AppText color="textMuted">{body}</AppText>
        </View>
        {planned && (
          <View style={styles.planned}>
            <AppText variant="subheading" headingLevel={3}>
              {t.lernen.plannedTitle}
            </AppText>
            {planned.map((item) => (
              <View key={item} style={styles.item}>
                <Icon name="check" size={20} color="primary" />
                <AppText style={styles.itemText}>{item}</AppText>
              </View>
            ))}
          </View>
        )}
        {action}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, maxWidth: 640 },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  text: { gap: spacing.xs },
  planned: { gap: spacing.sm },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  itemText: { flexShrink: 1 },
});
