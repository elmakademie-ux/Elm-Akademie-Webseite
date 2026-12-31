import { AiApiError, apiBase, postAi } from '@/features/ai/api';
import { describeAiError } from '@/features/ai/errors';

const token = async () => 'user-token';
const reply = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers });

describe('apiBase', () => {
  it('uses the same server on the web and needs an address on phones', () => {
    expect(apiBase(undefined, true)).toBe('');
    expect(apiBase(undefined, false)).toBeNull();
    expect(apiBase('https://app.example.org/', false)).toBe('https://app.example.org');
  });
});

describe('postAi', () => {
  it('sends the learner’s token and the body, nothing else', async () => {
    const fetchMock = jest.fn(async () => reply(200, { ok: true }));
    const result = await postAi(
      'chat',
      { message: 'Hallo' },
      { fetch: fetchMock as never, token, base: 'https://x.test' },
    );
    expect(result).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://x.test/api/ai/chat');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer user-token');
    expect(init.body).toBe('{"message":"Hallo"}');
  });

  it('does not call the server when signed out', async () => {
    const fetchMock = jest.fn();
    const signedOut = async () => {
      throw new AiApiError('signed-out', 'x');
    };
    await expect(
      postAi('chat', {}, { fetch: fetchMock as never, token: signedOut, base: '' }),
    ).rejects.toMatchObject({ kind: 'signed-out' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('explains a missing server address', async () => {
    await expect(postAi('chat', {}, { token, base: null })).rejects.toMatchObject({
      kind: 'not-configured',
    });
  });

  it.each([
    [401, 'signed-out'],
    [400, 'invalid'],
    [404, 'invalid'],
    [429, 'rate-limited'],
    [503, 'not-configured'],
    [502, 'server'],
    [500, 'server'],
  ])('maps status %i to %s', async (status, kind) => {
    const fetchMock = async () =>
      reply(status, { error: { message: 'x' } }, { 'Retry-After': '7' });
    await expect(
      postAi('chat', {}, { fetch: fetchMock as never, token, base: '' }),
    ).rejects.toMatchObject({ kind });
  });

  it('reports a lost connection as offline', async () => {
    const fetchMock = async () => {
      throw new TypeError('Failed to fetch');
    };
    await expect(
      postAi('chat', {}, { fetch: fetchMock as never, token, base: '' }),
    ).rejects.toMatchObject({ kind: 'offline' });
  });

  it('survives an answer that is not JSON', async () => {
    const fetchMock = async () => new Response('<html>', { status: 502 });
    await expect(
      postAi('chat', {}, { fetch: fetchMock as never, token, base: '' }),
    ).rejects.toMatchObject({ kind: 'server' });
  });
});

describe('describeAiError', () => {
  it('shows a German message for every kind, including unknown errors', () => {
    for (const kind of [
      'signed-out',
      'offline',
      'not-configured',
      'rate-limited',
      'server',
      'invalid',
    ] as const) {
      expect(describeAiError(new AiApiError(kind, 'x'))).toMatch(/\S/);
    }
    expect(describeAiError(new Error('boom'))).toMatch(/AI Lehrer/);
    expect(describeAiError(new AiApiError('rate-limited', 'x', 9))).toContain('9 s');
  });
});
