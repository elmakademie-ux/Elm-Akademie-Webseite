export type AiConfig = {
  apiKey: string;
  baseUrl: string;
  chatModel: string;
  realtimeModel: string;
  /** Empty: no transcript of the learner's speech is requested. */
  transcribeModel: string;
  voice: string;
  supabaseUrl: string;
  supabaseKey: string;
};

export class ConfigError extends Error {}

type Env = Record<string, string | undefined>;

/**
 * Reads the server settings when a request arrives, not when the module loads,
 * so a missing key shows up as a clear answer instead of a crashed server.
 * Models are settings because OpenAI renames them regularly.
 */
export function readAiConfig(env: Env = process.env): AiConfig {
  const apiKey = env.OPENAI_API_KEY?.trim();
  if (!apiKey) throw new ConfigError('OPENAI_API_KEY is not set');
  if (env.OPENAI_API_KEY?.startsWith('EXPO_PUBLIC')) throw new ConfigError('Invalid key');

  const supabaseUrl = env.EXPO_PUBLIC_SUPABASE_URL?.trim();
  const supabaseKey = env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!supabaseUrl || !supabaseKey) throw new ConfigError('Supabase is not configured');

  return {
    apiKey,
    baseUrl: (env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/+$/, ''),
    chatModel: env.OPENAI_CHAT_MODEL?.trim() || 'gpt-6.3-astra',
    realtimeModel: env.OPENAI_REALTIME_MODEL?.trim() || 'gpt-realtime-2.1',
    transcribeModel: env.OPENAI_REALTIME_TRANSCRIBE_MODEL?.trim() ?? 'gpt-4o-mini-transcribe',
    voice: env.OPENAI_REALTIME_VOICE?.trim() || 'marin',
    supabaseUrl,
    supabaseKey,
  };
}
