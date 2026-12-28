import {
  TabList,
  Tabs,
  TabSlot,
  TabTrigger,
  type TabListProps,
  type TabTriggerSlotProps,
} from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/brand/brand-mark';
import { AppText, Icon, isHighlighted, type IconName } from '@/components/ui';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { t } from '@/i18n';
import { colors, minTouchSize, radius, spacing } from '@/theme';

import { navItems } from './nav-items';

/**
 * Main navigation for all platforms: a bottom bar on phones, a narrow rail on
 * tablets and a sidebar on wide windows. The current screen renders beside it.
 */
export function Navigation() {
  const isCompact = useBreakpoint() === 'compact';

  return (
    <Tabs style={isCompact ? styles.rootCompact : styles.rootWide}>
      <TabList asChild>
        <NavigationContainer>
          {navItems.map(({ name, href, label, icon }) => (
            <TabTrigger key={name} name={name} href={href} asChild>
              <NavigationItem label={label} icon={icon} />
            </TabTrigger>
          ))}
        </NavigationContainer>
      </TabList>
      <TabSlot style={styles.slot} />
    </Tabs>
  );
}

function NavigationContainer({ children, ...props }: TabListProps) {
  const breakpoint = useBreakpoint();
  const insets = useSafeAreaInsets();

  if (breakpoint === 'compact') {
    return (
      <View
        {...props}
        role="navigation"
        aria-label={t.common.mainNavigation}
        style={[styles.bar, { paddingBottom: insets.bottom + spacing.xxs }]}>
        {children}
      </View>
    );
  }

  const isRail = breakpoint === 'medium';
  return (
    <View
      {...props}
      role="navigation"
      aria-label={t.common.mainNavigation}
      style={[
        styles.side,
        isRail ? styles.rail : styles.sidebar,
        { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.lg },
      ]}>
      <View style={[styles.brand, isRail && styles.brandRail]}>
        <BrandMark />
        {!isRail && <AppText variant="subheading">{t.brand.name}</AppText>}
      </View>
      {children}
    </View>
  );
}

type NavigationItemProps = Omit<TabTriggerSlotProps, 'children' | 'ref'> & {
  ref?: ComponentProps<typeof Pressable>['ref'];
  label: string;
  icon: IconName;
};

function NavigationItem({ label, icon, isFocused = false, ...props }: NavigationItemProps) {
  const breakpoint = useBreakpoint();
  const isSidebar = breakpoint === 'expanded';
  const color = isFocused ? 'primary' : 'textMuted';

  return (
    <Pressable
      {...props}
      accessibilityRole="link"
      accessibilityLabel={label}
      accessibilityState={{ selected: isFocused }}
      aria-current={isFocused ? 'page' : undefined}
      style={StyleSheet.flatten([
        styles.item,
        !isSidebar && styles.itemStacked,
        breakpoint === 'compact' && styles.itemInBar,
      ])}>
      {(state) =>
        isSidebar ? (
          <View
            style={[
              styles.sidebarRow,
              isHighlighted(state) && styles.itemHover,
              isFocused && styles.itemSelected,
            ]}>
            <Icon name={icon} color={color} />
            <AppText variant="label" color={isFocused ? 'primaryPressed' : 'text'}>
              {label}
            </AppText>
          </View>
        ) : (
          <>
            <View
              style={[
                styles.stackedIcon,
                isHighlighted(state) && styles.itemHover,
                isFocused && styles.itemSelected,
              ]}>
              <Icon name={icon} color={color} />
            </View>
            <AppText
              variant="caption"
              color={isFocused ? 'primaryPressed' : 'textMuted'}
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}>
              {label}
            </AppText>
          </>
        )
      }
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // The navigation comes first in reading order, so the phone layout is reversed.
  rootCompact: { flex: 1, flexDirection: 'column-reverse', backgroundColor: colors.background },
  rootWide: { flex: 1, flexDirection: 'row', backgroundColor: colors.background },
  slot: { flex: 1 },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: spacing.xs,
    paddingHorizontal: spacing.xxs,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  side: {
    flexDirection: 'column',
    justifyContent: 'flex-start',
    gap: spacing.xxs,
    backgroundColor: colors.surface,
    borderEndWidth: 1,
    borderEndColor: colors.border,
  },
  rail: { width: 96, paddingHorizontal: spacing.xxs, gap: spacing.sm },
  sidebar: { width: 248, paddingHorizontal: spacing.md },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.lg,
  },
  brandRail: { justifyContent: 'center', paddingBottom: spacing.sm },
  item: { minHeight: minTouchSize, borderRadius: radius.md },
  itemStacked: { alignItems: 'center', gap: 2 },
  itemInBar: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
  sidebarRow: {
    minHeight: minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
  },
  stackedIcon: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs,
    borderRadius: radius.pill,
  },
  itemHover: { backgroundColor: colors.background },
  itemSelected: { backgroundColor: colors.primaryTint },
});
