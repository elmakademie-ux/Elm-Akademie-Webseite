import { Text, type TextProps } from 'react-native';

import { colors, typography, type ColorToken, type TypographyVariant } from '@/theme';

export type AppTextProps = TextProps & {
  variant?: TypographyVariant;
  color?: ColorToken;
  /** Marks the text as a heading for screen readers and, on web, renders h1 to h6. */
  headingLevel?: 1 | 2 | 3;
};

export function AppText({
  variant = 'body',
  color = 'text',
  headingLevel,
  style,
  ...props
}: AppTextProps) {
  const headingProps = headingLevel ? { role: 'heading' as const, 'aria-level': headingLevel } : {};
  return (
    <Text
      {...headingProps}
      {...props}
      style={[typography[variant], { color: colors[color] }, style]}
    />
  );
}
