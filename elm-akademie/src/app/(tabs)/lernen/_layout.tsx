import { Stack } from 'expo-router';

import { colors } from '@/theme';

/** Keeps the module list below a module that was opened by a direct link. */
export const unstable_settings = { anchor: 'index' };

export default function LernenLayout() {
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
    />
  );
}
