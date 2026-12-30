import { StyleSheet, View } from 'react-native';

import { AppText, Icon } from '@/components/ui';
import { t } from '@/i18n';
import { colors, spacing } from '@/theme';

import type { VoiceState } from './voice-types';

/**
 * Avatars the teacher screen can show. Only the voice avatar exists. A video
 * avatar (a talking face) would be a second provider with `kind: 'video'` that
 * receives the teacher's audio and renders a stream; nothing of that is built,
 * so it is listed as planned and the screen says so.
 */
export type AvatarProvider = {
  id: string;
  kind: 'voice' | 'video';
  status: 'available' | 'planned';
};

export const avatarProviders: readonly AvatarProvider[] = [
  { id: 'voice', kind: 'voice', status: 'available' },
  { id: 'video', kind: 'video', status: 'planned' },
];

/** Shows who is talking. It is a voice indicator, not a video of a teacher. */
export function TeacherAvatar({ state }: { state: VoiceState }) {
  const active = state === 'speaking';
  return (
    <View style={styles.container}>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={t.aiLehrer.speaking.states[state]}
        style={[
          styles.orb,
          active && styles.orbActive,
          state === 'listening' && styles.orbListening,
        ]}>
        <Icon name="aiTeacher" size={36} color="textOnPrimary" />
      </View>
      <AppText variant="label" accessibilityLiveRegion="polite">
        {t.aiLehrer.speaking.states[state]}
      </AppText>
      <AppText variant="caption" color="textMuted">
        {t.aiLehrer.avatar.voiceActive}
      </AppText>
      <AppText variant="caption" color="textMuted">
        {t.aiLehrer.avatar.videoPlanned}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.xs },
  orb: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderWidth: 4,
    borderColor: colors.primaryTint,
  },
  orbListening: { borderColor: colors.secondary },
  orbActive: { borderColor: colors.accent },
});
