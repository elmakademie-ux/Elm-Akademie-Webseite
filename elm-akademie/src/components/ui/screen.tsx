import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBreakpoint } from '@/hooks/use-breakpoint';
import { colors, maxContentWidth, spacing } from '@/theme';

/** Scrolling page with safe areas, page margins and a maximum reading width. */
export function Screen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const margin = useBreakpoint() === 'compact' ? spacing.md : spacing.xl;

  return (
    <ScrollView
      role="main"
      style={styles.scroll}
      contentContainerStyle={{
        paddingTop: insets.top + margin,
        paddingBottom: spacing.xl,
        paddingHorizontal: margin,
      }}>
      <View style={styles.content}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  content: { width: '100%', maxWidth: maxContentWidth, alignSelf: 'center', gap: spacing.lg },
});
