import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './app-text';
import { Icon } from './icon';

type NoticeProps = { tone?: 'info' | 'error'; message: string };

/** A message about the whole form or page. Screen readers announce it when it appears. */
export function Notice({ tone = 'info', message }: NoticeProps) {
  const isError = tone === 'error';
  return (
    <View
      role={isError ? 'alert' : 'status'}
      accessibilityLiveRegion="polite"
      style={[styles.notice, isError && styles.error]}>
      <Icon name={isError ? 'error' : 'info'} size={20} color={isError ? 'danger' : 'primary'} />
      <AppText variant="small" color={isError ? 'danger' : 'text'} style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primaryTint,
  },
  error: { backgroundColor: colors.dangerTint },
  text: { flex: 1 },
});
