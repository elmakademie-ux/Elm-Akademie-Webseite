import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { t } from '@/i18n';
import { colors, spacing } from '@/theme';

type DetailListProps = { items: readonly { label: string; value: string | null }[] };

/** Labels with their values. Missing values are named as such. */
export function DetailList({ items }: DetailListProps) {
  return (
    <View>
      {items.map(({ label, value }, index) => (
        <View key={label} style={[styles.item, index > 0 && styles.divider]}>
          <AppText variant="small" color="textMuted" style={styles.label}>
            {label}
          </AppText>
          <AppText color={value ? 'text' : 'textMuted'} style={styles.value}>
            {value || t.profil.notSet}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingVertical: spacing.sm,
    columnGap: spacing.md,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  label: { width: 150 },
  value: { flexGrow: 1, flexShrink: 1, flexBasis: 180 },
});
