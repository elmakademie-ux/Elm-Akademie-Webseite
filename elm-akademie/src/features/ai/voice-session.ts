import {
  VoiceError,
  type VoiceSessionOptions,
  type VoiceSession,
  type VoiceSupport,
} from './voice-types';

/**
 * Android and iOS: live voice needs WebRTC, which Expo Go does not include.
 * It would need a development build with `react-native-webrtc`; that is not
 * part of this phase, so the app says so instead of pretending.
 */
export function voiceSupport(): VoiceSupport {
  return {
    supported: false,
    reason:
      'Die Sprachfunktion läuft im Moment im Browser. In der App für Android und iOS ist sie noch nicht verfügbar.',
  };
}

export async function startVoiceSession(_options: VoiceSessionOptions): Promise<VoiceSession> {
  throw new VoiceError(
    'unsupported',
    voiceSupport().supported ? '' : (voiceSupport() as { reason: string }).reason,
  );
}
