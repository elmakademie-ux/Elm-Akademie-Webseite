import { getSupabase } from '@/lib/supabase';

import type { ChatReply, Level, Scenario, Speed, WritingFeedback } from './types';

export class AiApiError extends Error {
  constructor(
    readonly kind:
      'signed-out' | 'offline' | 'not-configured' | 'rate-limited' | 'server' | 'invalid',
    message: string,
    readonly retryAfter?: number,
  ) {
    super(message);
  }
}

/**
 * Where the AI routes live. On the web they are on the same server as the app.
 * A phone app needs the full address of the deployed web app.
 */
export function apiBase(
  env = process.env.EXPO_PUBLIC_API_URL,
  isWeb = process.env.EXPO_OS === 'web',
) {
  const base = env?.trim().replace(/\/+$/, '');
  return base || (isWeb ? '' : null);
}

type Fetcher = typeof fetch;

async function accessToken(): Promise<string> {
  const supabase = getSupabase();
  const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } };
  if (!data.session) throw new AiApiError('signed-out', 'Bitte melde dich an.');
  return data.session.access_token;
}

export async function postAi<T>(
  path: string,
  body: unknown,
  deps: { fetch?: Fetcher; token?: () => Promise<string>; base?: string | null } = {},
): Promise<T> {
  const base = deps.base === undefined ? apiBase() : deps.base;
  if (base === null) {
    throw new AiApiError('not-configured', 'Die Adresse des Servers fehlt (EXPO_PUBLIC_API_URL).');
  }
  const token = await (deps.token ?? accessToken)();

  let response: Response;
  try {
    response = await (deps.fetch ?? fetch)(`${base}/api/ai/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AiApiError(
      'offline',
      'Keine Verbindung. Prüfe dein Internet und versuche es noch einmal.',
    );
  }

  const data: unknown = await response.json().catch(() => null);
  if (response.ok) return data as T;

  const message =
    (data as { error?: { message?: string } } | null)?.error?.message ??
    'Etwas ist schiefgelaufen.';
  if (response.status === 401) throw new AiApiError('signed-out', message);
  if (response.status === 429) {
    throw new AiApiError(
      'rate-limited',
      message,
      Number(response.headers.get('Retry-After')) || undefined,
    );
  }
  if (response.status === 503) throw new AiApiError('not-configured', message);
  if (response.status === 400 || response.status === 404) throw new AiApiError('invalid', message);
  throw new AiApiError('server', message);
}

export type ChatResult = ChatReply & {
  conversationId: string | null;
  level: Level;
  saved: boolean;
};
export type WritingResult = WritingFeedback & { level: Level; saved: boolean };
export type RealtimeToken = {
  clientSecret: string;
  expiresAt: number | null;
  model: string;
  transcription: boolean;
  conversationId: string | null;
  level: Level;
  instructions: string;
  speedHints: Record<Speed, string>;
};

export const sendChat = (body: { message: string; level: Level; conversationId?: string }) =>
  postAi<ChatResult>('chat', body);

export const checkWriting = (body: { text: string; level: Level }) =>
  postAi<WritingResult>('writing', body);

export const requestRealtimeToken = (body: {
  mode: 'voice' | 'speaking';
  level: Level;
  scenario?: Scenario;
  speed: Speed;
}) => postAi<RealtimeToken>('realtime-token', body);
