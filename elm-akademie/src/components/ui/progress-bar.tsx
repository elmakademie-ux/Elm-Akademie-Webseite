import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { colors, radius, spacing } from '@/theme';

import { AppText } from './app-text';

type ProgressBarProps = {
  label: string;
  /** Share from 0 to 1. Pass `null` when there is no data; this is not the same as 0 %. */
  value: number | null;
};

export function toPercent(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.round(Math.min(1, Math.max(0, value)) * 100);
}

export function ProgressBar({ label, value }: ProgressBarProps) {
  const percent = value === null ? null : toPercent(value);
  const text = percent === null ? t.progress.noData : `${percent} %`;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={percent === null ? { text } : { min: 0, max: 100, now: percent, text }}
      style={styles.container}>
      <View style={styles.labels}>
        <AppText variant="label">{label}</AppText>
        <AppText variant="small" color="textMuted">
          {text}
        </AppText>
      </View>
      <View style={[styles.track, percent === null && styles.trackEmpty]}>
        {percent !== null && (
          <View testID="progress-fill" style={[styles.fill, { width: `${percent}%` }]} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  labels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  track: {
    height: 8,
    overflow: 'hidden',
    borderRadius: radius.pill,
    backgroundColor: colors.primaryTint,
  },
  trackEmpty: { backgroundColor: colors.border },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.primary },
});
