import { useRouter, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { colors, minTouchSize, radius, spacing } from '@/theme';

import { AppText } from './app-text';
import { Icon } from './icon';
import { PageTitle } from './page-title';

type HeaderProps = {
  title: string;
  subtitle?: string;
  /** Shows a back button that leads up to this page, also after a deep link. */
  backHref?: Href;
  /** Optional content at the end of the row, e.g. a status badge. */
  trailing?: ReactNode;
};

export function Header({ title, subtitle, backHref, trailing }: HeaderProps) {
  const router = useRouter();

  return (
    <View style={styles.header}>
      <PageTitle title={title} />
      {backHref && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.common.back}
          onPress={() => router.dismissTo(backHref)}
          style={({ pressed }) => [
            styles.back,
            pressed && { backgroundColor: colors.primaryTint },
          ]}>
          <Icon name="back" color="primaryPressed" />
        </Pressable>
      )}
      <View style={styles.text}>
        <AppText variant="title" headingLevel={1}>
          {title}
        </AppText>
        {subtitle && <AppText color="textMuted">{subtitle}</AppText>}
      </View>
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  back: {
    width: minTouchSize,
    height: minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  text: { flex: 1, minWidth: 220, gap: spacing.xxs },
});
