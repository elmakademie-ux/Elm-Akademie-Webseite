import type { PressableStateCallbackType } from 'react-native';

/** True while a pressable is pressed or, on web, hovered (react-native-web adds `hovered`). */
export function isHighlighted(state: PressableStateCallbackType & { hovered?: boolean }): boolean {
  return state.pressed || state.hovered === true;
}
