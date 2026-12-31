import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { t } from '@/i18n';
import { colors, spacing } from '@/theme';

import { cefrLevels, type CefrLevel } from './catalog';

const STEP_HEIGHT = 30;

/**
 * The four CEFR levels as ascending steps, for use on the brand gradient. The
 * learner's target is highlighted and the steps above it are toned down.
 */
export function LevelStairs({ target = 'B2' }: { target?: CefrLevel }) {
  const targetIndex = cefrLevels.indexOf(target);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t.home.stairsLabel}
      style={styles.stairs}>
      {cefrLevels.map((level, index) => {
        const isTarget = index === targetIndex;
        return (
          <View
            key={level}
            style={[
              styles.step,
              { height: 44 + index * STEP_HEIGHT },
              isTarget && { backgroundColor: colors.accent },
              index > targetIndex && styles.beyondTarget,
            ]}>
            <AppText variant="label" color={isTarget ? 'textOnAccent' : 'primaryPressed'}>
              {level}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  beyondTarget: { backgroundColor: colors.primaryTint, opacity: 0.6 },
  stairs: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xxs },
  step: {
    flex: 1,
    maxWidth: 72,
    minWidth: 48,
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopStartRadius: 10,
    borderTopEndRadius: 10,
    backgroundColor: colors.surface,
  },
});
