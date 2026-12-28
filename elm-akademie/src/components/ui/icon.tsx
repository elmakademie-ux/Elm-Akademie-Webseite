import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { colors, radius, type ColorToken } from '@/theme';

type SymbolName = Exclude<SymbolViewProps['name'], string>;

/** SF Symbols on iOS, Material Symbols on Android and web. */
const symbols = {
  home: { ios: 'house.fill', android: 'home', web: 'home' },
  learn: { ios: 'graduationcap.fill', android: 'school', web: 'school' },
  aiTeacher: { ios: 'bubble.left.and.bubble.right.fill', android: 'forum', web: 'forum' },
  exams: { ios: 'checklist', android: 'assignment', web: 'assignment' },
  profile: { ios: 'person.fill', android: 'person', web: 'person' },
  vocabulary: { ios: 'rectangle.on.rectangle', android: 'style', web: 'style' },
  grammar: { ios: 'puzzlepiece', android: 'extension', web: 'extension' },
  reading: { ios: 'book', android: 'menu_book', web: 'menu_book' },
  listening: { ios: 'headphones', android: 'headphones', web: 'headphones' },
  writing: { ios: 'pencil', android: 'edit', web: 'edit' },
  speaking: { ios: 'mic', android: 'mic', web: 'mic' },
  back: { ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' },
  forward: { ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' },
  visible: { ios: 'eye', android: 'visibility', web: 'visibility' },
  hidden: { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' },
  email: { ios: 'envelope', android: 'mail', web: 'mail' },
  info: { ios: 'info.circle', android: 'info', web: 'info' },
  error: { ios: 'exclamationmark.circle', android: 'error', web: 'error' },
  play: { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' },
  video: { ios: 'play.rectangle.fill', android: 'smart_display', web: 'smart_display' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
} as const satisfies Record<string, SymbolName>;

export type IconName = keyof typeof symbols;

type IconProps = { name: IconName; size?: number; color?: ColorToken };

/** Decorative icon. The control or text next to it carries the accessible name. */
export function Icon({ name, size = 24, color = 'text' }: IconProps) {
  return (
    <SymbolView name={symbols[name]} size={size} tintColor={colors[color]} style={styles.icon} />
  );
}

/** Icon on a tinted square, used at the start of cards. */
export function IconTile({ name }: { name: IconName }) {
  return (
    <View style={styles.tile}>
      <Icon name={name} color="primary" />
    </View>
  );
}

const styles = StyleSheet.create({
  icon: { flexShrink: 0 },
  tile: {
    width: 44,
    height: 44,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primaryTint,
  },
});
