import { Stack } from 'expo-router';

import { colors } from '@/theme';

/** Keeps the profile below its edit page, also when that was opened by a direct link. */
export const unstable_settings = { anchor: 'index' };

export default function ProfilLayout() {
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
    />
  );
}
