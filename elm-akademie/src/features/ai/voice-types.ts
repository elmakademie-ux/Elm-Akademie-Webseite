import type { Speed } from './types';

export type VoiceState = 'idle' | 'connecting' | 'listening' | 'speaking' | 'error';

export type VoiceErrorKind =
  | 'permission-denied'
  | 'no-microphone'
  | 'microphone-unavailable'
  | 'unsupported'
  | 'connection'
  | 'session';

export class VoiceError extends Error {
  constructor(
    readonly kind: VoiceErrorKind,
    message: string,
  ) {
    super(message);
  }
}

export type VoiceTranscript = { role: 'user' | 'assistant'; text: string };

export type VoiceSessionOptions = {
  /** Fetches a short-lived key from the server. Called once per session. */
  getToken: () => Promise<{
    clientSecret: string;
    model: string;
    instructions: string;
    speedHints: Record<Speed, string>;
  }>;
  speed: Speed;
  onState: (state: VoiceState) => void;
  onTranscript: (transcript: VoiceTranscript) => void;
  onError: (error: VoiceError) => void;
};

export type VoiceSession = {
  stop: () => void;
  setSpeed: (speed: Speed) => void;
  mute: (muted: boolean) => void;
};

/** What this device can do: live voice needs WebRTC in the browser. */
export type VoiceSupport = { supported: true } | { supported: false; reason: string };
