import { useId, useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { useHydrated } from '@/hooks/use-hydrated';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';

import { AppText } from './app-text';

type InputProps = Omit<TextInputProps, 'style' | 'accessibilityLabel'> & {
  label: string;
  hint?: string;
  error?: string;
  /** A control inside the field, at its end. */
  trailing?: ReactNode;
};

export function Input({
  label,
  hint,
  error,
  trailing,
  editable = true,
  onFocus,
  onBlur,
  ...props
}: InputProps) {
  const [focused, setFocused] = useState(false);
  // React's server and client IDs can differ here, so the ID is added after hydration.
  const id = useId();
  const messageId = useHydrated() ? id : undefined;
  const message = error ?? hint;

  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <View>
        <TextInput
          placeholderTextColor={colors.textMuted}
          {...props}
          editable={editable}
          accessibilityLabel={label}
          accessibilityHint={message}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            focused && styles.focused,
            error !== undefined && styles.invalid,
            !editable && styles.readOnly,
            trailing !== undefined && styles.withTrailing,
          ]}
        />
        {trailing !== undefined && <View style={styles.trailing}>{trailing}</View>}
      </View>
      {message !== undefined && (
        <AppText
          nativeID={messageId}
          variant="small"
          color={error ? 'danger' : 'textMuted'}
          accessibilityLiveRegion={error ? 'polite' : 'none'}>
          {message}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  input: {
    ...typography.body,
    lineHeight: undefined,
    minHeight: minTouchSize,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  focused: { borderColor: colors.primary },
  invalid: { borderColor: colors.danger },
  withTrailing: { paddingEnd: minTouchSize + spacing.xs },
  trailing: { position: 'absolute', end: 0, top: 0, bottom: 0, justifyContent: 'center' },
  readOnly: { backgroundColor: colors.background, color: colors.textMuted },
});
