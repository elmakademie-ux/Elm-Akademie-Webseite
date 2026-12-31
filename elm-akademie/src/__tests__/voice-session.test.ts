import {
  startVoiceSession as startNative,
  voiceSupport as nativeSupport,
} from '@/features/ai/voice-session';
import { startVoiceSession, voiceSupport } from '@/features/ai/voice-session.web';
import { VoiceError, type VoiceSessionOptions } from '@/features/ai/voice-types';

type Handler = ((event: { data: string }) => void) | null;

class FakeChannel {
  readyState = 'connecting';
  onopen: (() => void) | null = null;
  onmessage: Handler = null;
  sent: unknown[] = [];
  send(data: string) {
    this.sent.push(JSON.parse(data));
  }
  open() {
    this.readyState = 'open';
    this.onopen?.();
  }
  emit(event: object) {
    this.onmessage?.({ data: JSON.stringify(event) });
  }
}

let channel: FakeChannel;
let peer: FakePeer;

class FakePeer {
  connectionState = 'new';
  onconnectionstatechange: (() => void) | null = null;
  ontrack: unknown = null;
  tracks: unknown[] = [];
  closed = false;
  constructor() {
    peer = this;
  }
  addTrack(track: unknown) {
    this.tracks.push(track);
  }
  createDataChannel() {
    channel = new FakeChannel();
    return channel;
  }
  async createOffer() {
    return { type: 'offer', sdp: 'v=0 offer' };
  }
  async setLocalDescription() {}
  async setRemoteDescription() {
    // The call is answered: the data channel opens a moment later.
    setTimeout(() => channel.open(), 0);
  }
  close() {
    this.closed = true;
  }
}

const track = { stop: jest.fn(), enabled: true };
const stream = { getTracks: () => [track], getAudioTracks: () => [track] };

const token = {
  clientSecret: 'ek_short_lived',
  model: 'rt',
  instructions: 'BASE',
  speedHints: { slow: 'SLOW', normal: 'NORMAL', fast: 'FAST' },
};

function options(overrides: Partial<VoiceSessionOptions> = {}) {
  return {
    getToken: jest.fn(async () => token),
    speed: 'normal',
    onState: jest.fn(),
    onTranscript: jest.fn(),
    onError: jest.fn(),
    ...overrides,
  } as VoiceSessionOptions & {
    getToken: jest.Mock;
    onState: jest.Mock;
    onTranscript: jest.Mock;
    onError: jest.Mock;
  };
}

const g = globalThis as Record<string, unknown>;
let fetchMock: jest.Mock;

beforeEach(() => {
  track.stop.mockClear();
  fetchMock = jest.fn(async () => new Response('v=0 answer', { status: 201 }));
  g.fetch = fetchMock;
  g.RTCPeerConnection = FakePeer;
  g.navigator = { mediaDevices: { getUserMedia: jest.fn(async () => stream) } };
  g.document = { createElement: () => ({ autoplay: false, srcObject: null }) };
});
afterAll(() => {
  delete g.RTCPeerConnection;
  delete g.document;
});

const mic = () =>
  (g.navigator as { mediaDevices: { getUserMedia: jest.Mock } }).mediaDevices.getUserMedia;

describe('voice permissions and support', () => {
  it('reports when the browser cannot do voice', () => {
    delete g.RTCPeerConnection;
    expect(voiceSupport()).toMatchObject({ supported: false });
    g.RTCPeerConnection = FakePeer;
    expect(voiceSupport()).toEqual({ supported: true });
  });

  it('asks for the microphone before it asks the server for a key', async () => {
    mic().mockRejectedValue(Object.assign(new Error('denied'), { name: 'NotAllowedError' }));
    const opts = options();
    await expect(startVoiceSession(opts)).rejects.toMatchObject({ kind: 'permission-denied' });
    expect(opts.getToken).not.toHaveBeenCalled();
    expect(opts.onState).toHaveBeenLastCalledWith('error');
  });

  it('explains a missing microphone', async () => {
    mic().mockRejectedValue(Object.assign(new Error('none'), { name: 'NotFoundError' }));
    await expect(startVoiceSession(options())).rejects.toMatchObject({ kind: 'no-microphone' });
  });

  it('explains a microphone that cannot be opened (busy or unsupported)', async () => {
    mic().mockRejectedValue(Object.assign(new Error('busy'), { name: 'NotReadableError' }));
    await expect(startVoiceSession(options())).rejects.toMatchObject({
      kind: 'microphone-unavailable',
    });
  });

  it('is not available in the phone app, and says so', async () => {
    expect(nativeSupport()).toMatchObject({ supported: false });
    await expect(startNative(options())).rejects.toBeInstanceOf(VoiceError);
    await expect(startNative(options())).rejects.toMatchObject({ kind: 'unsupported' });
  });
});

describe('a voice session', () => {
  it('connects with the short-lived key only and reports the conversation', async () => {
    const opts = options();
    const session = await startVoiceSession(opts);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.openai.com/v1/realtime/calls');
    expect(init.headers.Authorization).toBe('Bearer ek_short_lived');
    expect(init.headers['Content-Type']).toBe('application/sdp');
    expect(init.body).toBe('v=0 offer');
    expect(peer.tracks).toHaveLength(1);
    expect(opts.onState.mock.calls.map((c) => c[0])).toEqual(['connecting', 'listening']);

    // The teacher greets first; the level instructions and speed are applied.
    expect(channel.sent[0]).toEqual({ type: 'response.create' });
    expect(channel.sent[1]).toMatchObject({
      type: 'session.update',
      session: { instructions: 'BASE\n\nNORMAL' },
    });

    channel.emit({
      type: 'conversation.item.input_audio_transcription.completed',
      transcript: ' Guten Tag ',
    });
    channel.emit({ type: 'response.output_audio_transcript.done', transcript: 'Hallo!' });
    channel.emit({ type: 'response.output_audio.delta' });
    channel.emit({ type: 'response.done' });
    expect(opts.onTranscript.mock.calls.map((c) => c[0])).toEqual([
      { role: 'user', text: 'Guten Tag' },
      { role: 'assistant', text: 'Hallo!' },
    ]);
    expect(opts.onState.mock.calls.map((c) => c[0]).slice(-2)).toEqual(['speaking', 'listening']);
    channel.onmessage?.({ data: 'not json' }); // must not throw

    session.stop();
    expect(track.stop).toHaveBeenCalled();
    expect(peer.closed).toBe(true);
    expect(opts.onState).toHaveBeenLastCalledWith('idle');
  });

  it('changes the speaking speed during the conversation', async () => {
    const session = await startVoiceSession(options());
    session.setSpeed('slow');
    expect(channel.sent.at(-1)).toMatchObject({ session: { instructions: 'BASE\n\nSLOW' } });
    session.setSpeed('fast');
    expect(channel.sent.at(-1)).toMatchObject({ session: { instructions: 'BASE\n\nFAST' } });
  });

  it('mutes and unmutes the microphone', async () => {
    const session = await startVoiceSession(options());
    session.mute(true);
    expect(track.enabled).toBe(false);
    session.mute(false);
    expect(track.enabled).toBe(true);
  });

  it('releases the microphone when the server refuses a key', async () => {
    const opts = options({
      getToken: jest.fn(async () => {
        throw new Error('401');
      }),
    });
    await expect(startVoiceSession(opts)).rejects.toMatchObject({ kind: 'session' });
    expect(track.stop).toHaveBeenCalled();
  });

  it('releases the microphone when OpenAI rejects the call', async () => {
    fetchMock.mockResolvedValue(new Response('no', { status: 401 }));
    await expect(startVoiceSession(options())).rejects.toMatchObject({ kind: 'session' });
    expect(track.stop).toHaveBeenCalled();
    expect(peer.closed).toBe(true);
  });

  it('reports a network failure to the sound service', async () => {
    fetchMock.mockRejectedValue(new TypeError('offline'));
    await expect(startVoiceSession(options())).rejects.toMatchObject({ kind: 'connection' });
  });

  it('reports a dropped connection and frees the microphone', async () => {
    const opts = options();
    await startVoiceSession(opts);
    peer.connectionState = 'failed';
    peer.onconnectionstatechange?.();
    expect(opts.onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'connection' }));
    expect(track.stop).toHaveBeenCalled();
  });
});
