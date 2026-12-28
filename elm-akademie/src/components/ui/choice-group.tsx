import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { colors, minTouchSize, radius, spacing } from '@/theme';

import { AppText } from './app-text';
import { Icon } from './icon';
import { isHighlighted } from './is-highlighted';

type Value = string | number;

export type Choice<T extends Value> = {
  value: T;
  title: string;
  description?: string;
  /** For screen readers, when the title is an abbreviation. */
  accessibilityLabel?: string;
  disabled?: boolean;
};

type ChoiceGroupProps<T extends Value> = {
  label: string;
  /** Hides the label when the page already shows the question as its title. */
  hideLabel?: boolean;
  hint?: string;
  error?: string;
  choices: readonly Choice<T>[];
  /** `list` for choices with a description, `chips` for short ones. */
  layout?: 'list' | 'chips';
} & (
  | { multiple: true; value: readonly T[]; onChange: (value: T[]) => void }
  | { multiple?: false; value: T | null; onChange: (value: T) => void }
);

/** Browsers select radio buttons and checkboxes with Space; react-native-web only knows Enter. */
function onSpaceKey(action: () => void): object {
  if (Platform.OS !== 'web') return {};
  return {
    onKeyDown(event: { key: string; preventDefault: () => void }) {
      if (event.key !== ' ') return;
      event.preventDefault();
      action();
    },
  };
}

/** One choice (radio buttons) or several (checkboxes), as large touch targets. */
export function ChoiceGroup<T extends Value>(props: ChoiceGroupProps<T>) {
  const { label, hideLabel = false, hint, error, choices, layout = 'list' } = props;
  const isChips = layout === 'chips';

  function isSelected(value: T) {
    return props.multiple ? props.value.includes(value) : props.value === value;
  }

  function select(value: T) {
    if (!props.multiple) props.onChange(value);
    else if (isSelected(value)) props.onChange(props.value.filter((item) => item !== value));
    else props.onChange([...props.value, value]);
  }

  return (
    <View
      role={props.multiple ? 'group' : 'radiogroup'}
      aria-label={label}
      accessibilityHint={error ?? hint}
      style={styles.group}>
      {!hideLabel && <AppText variant="label">{label}</AppText>}
      {hint && (
        <AppText variant="small" color="textMuted">
          {hint}
        </AppText>
      )}
      <View style={isChips ? styles.chips : styles.list}>
        {choices.map(({ value, title, description, accessibilityLabel, disabled = false }) => {
          const selected = isSelected(value);
          return (
            <Pressable
              key={value}
              role={props.multiple ? 'checkbox' : 'radio'}
              aria-checked={selected}
              aria-label={accessibilityLabel ?? [title, description].filter(Boolean).join('. ')}
              disabled={disabled}
              onPress={() => select(value)}
              {...onSpaceKey(() => select(value))}
              style={styles.pressable}>
              {(state) => (
                <View
                  style={[
                    styles.choice,
                    isChips && styles.chip,
                    isHighlighted(state) && !disabled && styles.highlighted,
                    selected && styles.selected,
                    disabled && styles.disabled,
                  ]}>
                  <View style={!isChips && styles.text}>
                    <AppText
                      variant={isChips ? 'label' : 'subheading'}
                      color={selected ? 'primaryPressed' : 'text'}>
                      {title}
                    </AppText>
                    {description && (
                      <AppText variant="small" color="textMuted">
                        {description}
                      </AppText>
                    )}
                  </View>
                  {!isChips && (
                    <View
                      style={[
                        styles.mark,
                        props.multiple && styles.markSquare,
                        selected && styles.markSelected,
                      ]}>
                      {selected && <Icon name="check" size={16} color="textOnPrimary" />}
                    </View>
                  )}
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
      {error && (
        <AppText variant="small" color="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.xs },
  list: { gap: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  pressable: { borderRadius: radius.md },
  choice: {
    minHeight: minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  chip: { minWidth: minTouchSize, justifyContent: 'center' },
  highlighted: { borderColor: colors.primary },
  selected: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  disabled: { opacity: 0.45 },
  text: { flex: 1 },
  mark: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.textMuted,
    borderRadius: radius.pill,
  },
  markSquare: { borderRadius: 6 },
  markSelected: { borderColor: colors.primary, backgroundColor: colors.primary },
});
