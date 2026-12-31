import {
  VoiceError,
  type VoiceSession,
  type VoiceSessionOptions,
  type VoiceSupport,
} from './voice-types';

const REALTIME_URL = 'https://api.openai.com/v1/realtime/calls';

export function voiceSupport(): VoiceSupport {
  const hasMic = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  const hasRtc = typeof RTCPeerConnection !== 'undefined';
  if (!hasMic || !hasRtc) {
    return {
      supported: false,
      reason:
        'Dein Browser unterstützt keine Sprachgespräche. Öffne die Seite über https oder nutze einen aktuellen Browser.',
    };
  }
  return { supported: true };
}

async function openMicrophone(): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
    });
  } catch (error) {
    const name = (error as { name?: string })?.name;
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      throw new VoiceError(
        'permission-denied',
        'Der Zugriff auf das Mikrofon wurde nicht erlaubt. Erlaube ihn in den Einstellungen deines Browsers und versuche es noch einmal.',
      );
    }
    if (name === 'NotFoundError' || name === 'OverconstrainedError') {
      throw new VoiceError('no-microphone', 'Es wurde kein Mikrofon gefunden.');
    }
    throw new VoiceError('microphone-unavailable', 'Das Mikrofon konnte nicht geöffnet werden.');
  }
}

/**
 * Starts a live conversation. The browser talks to OpenAI directly over WebRTC
 * with a short-lived key from our server; the permanent key is never here.
 */
export async function startVoiceSession(options: VoiceSessionOptions): Promise<VoiceSession> {
  const support = voiceSupport();
  if (!support.supported) throw new VoiceError('unsupported', support.reason);

  options.onState('connecting');
  // The microphone is requested first: a refusal then costs no server call.
  let stream: MediaStream;
  try {
    stream = await openMicrophone();
  } catch (error) {
    options.onState('error');
    throw error;
  }
  let closed = false;
  let pc: RTCPeerConnection | null = null;
  let audio: HTMLAudioElement | null = null;

  const cleanup = () => {
    closed = true;
    stream.getTracks().forEach((track) => track.stop());
    pc?.close();
    if (audio) audio.srcObject = null;
  };

  try {
    const token = await options.getToken();
    let hints = token.speedHints;
    let resolveChannel: () => void = () => {};
    const channelReady = new Promise<void>((resolve) => (resolveChannel = resolve));

    pc = new RTCPeerConnection();
    audio = document.createElement('audio');
    audio.autoplay = true;
    pc.ontrack = (event) => {
      if (audio) audio.srcObject = event.streams[0] ?? null;
    };
    stream.getTracks().forEach((track) => pc!.addTrack(track, stream));

    const channel = pc.createDataChannel('oai-events');
    const send = (event: object) => {
      if (channel.readyState === 'open') channel.send(JSON.stringify(event));
    };
    const sessionWithSpeed = (speed: VoiceSessionOptions['speed']) => ({
      type: 'session.update',
      session: { type: 'realtime', instructions: `${token.instructions}\n\n${hints[speed]}` },
    });

    channel.onopen = () => {
      options.onState('listening');
      resolveChannel();
      // The teacher opens the conversation.
      send({ type: 'response.create' });
    };
    channel.onmessage = (message) => {
      let event: { type?: string; transcript?: string };
      try {
        event = JSON.parse(String(message.data));
      } catch {
        return;
      }
      switch (event.type) {
        case 'input_audio_buffer.speech_started':
          options.onState('listening');
          break;
        case 'output_audio_buffer.started':
        case 'response.output_audio.delta':
          options.onState('speaking');
          break;
        case 'response.done':
          options.onState('listening');
          break;
        case 'conversation.item.input_audio_transcription.completed':
          if (event.transcript?.trim())
            options.onTranscript({ role: 'user', text: event.transcript.trim() });
          break;
        case 'response.output_audio_transcript.done':
          if (event.transcript?.trim())
            options.onTranscript({ role: 'assistant', text: event.transcript.trim() });
          break;
      }
    };
    pc.onconnectionstatechange = () => {
      if (closed) return;
      if (pc?.connectionState === 'failed' || pc?.connectionState === 'disconnected') {
        cleanup();
        options.onState('error');
        options.onError(new VoiceError('connection', 'Die Verbindung wurde unterbrochen.'));
      }
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    const response = await fetch(REALTIME_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token.clientSecret}`, 'Content-Type': 'application/sdp' },
      body: offer.sdp,
    }).catch(() => {
      throw new VoiceError('connection', 'Keine Verbindung zum Sprachdienst.');
    });
    if (!response.ok) {
      throw new VoiceError(
        'session',
        'Der Sprachdienst hat die Sitzung abgelehnt. Versuche es noch einmal.',
      );
    }
    await pc.setRemoteDescription({ type: 'answer', sdp: await response.text() });
    let timer: ReturnType<typeof setTimeout> | undefined;
    await Promise.race([
      channelReady,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new VoiceError('connection', 'Die Verbindung kam nicht zustande.')),
          15_000,
        );
      }),
    ]).finally(() => clearTimeout(timer));
    send(sessionWithSpeed(options.speed));

    return {
      stop() {
        if (closed) return;
        cleanup();
        options.onState('idle');
      },
      setSpeed(speed) {
        send(sessionWithSpeed(speed));
      },
      mute(muted) {
        stream.getAudioTracks().forEach((track) => (track.enabled = !muted));
      },
    };
  } catch (error) {
    cleanup();
    options.onState('error');
    throw error instanceof VoiceError
      ? error
      : new VoiceError('session', 'Die Sprachsitzung konnte nicht gestartet werden.');
  }
}
