import { Link, type Href } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import { t } from '@/i18n';
import { colors, minTouchSize, radius, spacing, type ColorToken } from '@/theme';

import { AppText } from './app-text';
import { Icon, type IconName } from './icon';
import { isHighlighted } from './is-highlighted';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'onBrand';

type ButtonProps = {
  title: string;
  variant?: ButtonVariant;
  icon?: IconName;
  iconPosition?: 'start' | 'end';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
} & (
  | { href: Href; onPress?: never }
  | { href?: never; onPress: NonNullable<PressableProps['onPress']> }
);

const variants: Record<
  ButtonVariant,
  { text: ColorToken; background: string; active: string; border: string }
> = {
  primary: {
    text: 'textOnPrimary',
    background: colors.primary,
    active: colors.primaryPressed,
    border: 'transparent',
  },
  secondary: {
    text: 'primaryPressed',
    background: colors.surface,
    active: colors.primaryTint,
    border: colors.border,
  },
  ghost: {
    text: 'primaryPressed',
    background: 'transparent',
    active: colors.primaryTint,
    border: 'transparent',
  },
  onBrand: {
    text: 'primaryPressed',
    background: colors.surface,
    active: colors.primaryTint,
    border: 'transparent',
  },
};

export function Button({
  title,
  variant = 'primary',
  icon,
  iconPosition = 'start',
  loading = false,
  disabled = false,
  fullWidth = false,
  href,
  onPress,
}: ButtonProps) {
  const look = variants[variant];
  const inactive = disabled || loading;
  const iconElement = icon && !loading ? <Icon name={icon} size={20} color={look.text} /> : null;

  const pressable = (
    <Pressable
      accessibilityRole={href ? 'link' : 'button'}
      accessibilityLabel={loading ? `${title}, ${t.common.loading}` : title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={StyleSheet.flatten([styles.pressable, fullWidth && styles.fullWidth])}>
      {(state) => (
        <View
          style={[
            styles.button,
            { backgroundColor: look.background, borderColor: look.border },
            isHighlighted(state) && !inactive && { backgroundColor: look.active },
            inactive && styles.inactive,
          ]}>
          {loading && <ActivityIndicator size="small" color={colors[look.text]} />}
          {iconPosition === 'start' && iconElement}
          <AppText variant="label" color={look.text} style={styles.title}>
            {title}
          </AppText>
          {iconPosition === 'end' && iconElement}
        </View>
      )}
    </Pressable>
  );

  // A link cannot be disabled, so an inactive link button renders without its target.
  return href && !inactive ? (
    <Link href={href} asChild>
      {pressable}
    </Link>
  ) : (
    pressable
  );
}

const styles = StyleSheet.create({
  pressable: { alignSelf: 'flex-start', borderRadius: radius.md },
  fullWidth: { alignSelf: 'stretch' },
  button: {
    minHeight: minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  inactive: { opacity: 0.55 },
  title: { textAlign: 'center', flexShrink: 1 },
});
