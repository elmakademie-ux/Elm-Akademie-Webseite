import { LinearGradient } from 'expo-linear-gradient';
import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, gradients, radius, shadows, spacing } from '@/theme';

import { isHighlighted } from './is-highlighted';

type CardProps = {
  children: ReactNode;
  /** `brand` puts the purple gradient behind the content. Use it once per screen at most. */
  variant?: 'surface' | 'brand';
} & ({ href: Href; accessibilityLabel: string } | { href?: never; accessibilityLabel?: never });

export function Card({ children, variant = 'surface', href, accessibilityLabel }: CardProps) {
  if (variant === 'brand') {
    return (
      <LinearGradient
        colors={gradients.brand.colors}
        locations={gradients.brand.locations}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, styles.brand]}>
        {children}
      </LinearGradient>
    );
  }

  if (!href) return <View style={[styles.card, styles.surface, styles.fill]}>{children}</View>;

  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={accessibilityLabel}
        style={StyleSheet.flatten([styles.pressable])}>
        {(state) => (
          <View
            style={[
              styles.card,
              styles.surface,
              styles.fill,
              isHighlighted(state) && styles.active,
            ]}>
            {children}
          </View>
        )}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  pressable: { flexGrow: 1, borderRadius: radius.lg },
  fill: { flexGrow: 1 },
  card: { padding: spacing.lg, borderRadius: radius.lg },
  surface: { backgroundColor: colors.surface, boxShadow: shadows.card },
  active: { boxShadow: shadows.raised },
  brand: { overflow: 'hidden' },
});
