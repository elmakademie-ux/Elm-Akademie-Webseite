import type { AiConfig } from './config';
import type { ChatMessage, ChatReply, Mistake, WritingFeedback } from './domain';
import { levels, mistakeCategories } from './domain';
import { HttpError } from './http';

export type FetchLike = typeof fetch;

const mistakeSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['original', 'corrected', 'explanation', 'category'],
  properties: {
    original: { type: 'string' },
    corrected: { type: 'string' },
    explanation: { type: 'string' },
    category: { type: 'string', enum: [...mistakeCategories] },
  },
};

export const chatSchema = {
  name: 'teacher_reply',
  strict: true,
  schema: {
    type: 'object',
    additionalProperties: false,
    required: ['reply', 'corrections', 'examples', 'exercise'],
    properties: {
      reply: { type: 'string' },
      corrections: { type: 'array', items: mistakeSchema },
      examples: { type: 'array', items: { type: 'string' } },
      exercise: {
        anyOf: [
          { type: 'null' },
          {
            type: 'object',
            additionalProperties: false,
            required: ['instruction', 'items', 'solutions'],
            properties: {
              instruction: { type: 'string' },
              items: { type: 'array', items: { type: 'string' } },
              solutions: { type: 'array', items: { type: 'string' } },
            },
          },
        ],
      },
    },
  },
} as const;

export const writingSchema = {
  name: 'writing_feedback',
  strict: true,
  schema: {
    type: 'object',
    additionalProperties: false,
    required: [
      'correctedText',
      'estimatedLevel',
      'mistakes',
      'vocabulary',
      'feedback',
      'strengths',
    ],
    properties: {
      correctedText: { type: 'string' },
      estimatedLevel: { type: 'string', enum: [...levels] },
      mistakes: { type: 'array', items: mistakeSchema },
      vocabulary: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['word', 'suggestion', 'note'],
          properties: {
            word: { type: 'string' },
            suggestion: { type: 'string' },
            note: { type: 'string' },
          },
        },
      },
      feedback: { type: 'string' },
      strengths: { type: 'string' },
    },
  },
} as const;

const upstreamError = () =>
  new HttpError(
    502,
    'ai_unavailable',
    'Die KI ist gerade nicht erreichbar. Versuche es gleich noch einmal.',
  );

/** Never forwards OpenAI's error text: it can contain account details. */
async function call(
  config: AiConfig,
  fetchImpl: FetchLike,
  path: string,
  init: RequestInit,
  signal?: AbortSignal,
): Promise<Response> {
  const timeout = AbortSignal.timeout(45_000);
  try {
    return await fetchImpl(`${config.baseUrl}${path}`, {
      ...init,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      headers: { Authorization: `Bearer ${config.apiKey}`, ...init.headers },
    });
  } catch {
    throw upstreamError();
  }
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function parseMistakes(value: unknown): Mistake[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): Mistake[] => {
    const m = item as Record<string, unknown>;
    const category = mistakeCategories.find((c) => c === m?.category) ?? 'other';
    const original = asText(m?.original);
    const corrected = asText(m?.corrected);
    if (!original || !corrected) return [];
    return [{ original, corrected, explanation: asText(m.explanation), category }];
  });
}

function strings(value: unknown, max: number): string[] {
  return Array.isArray(value) ? value.map(asText).filter(Boolean).slice(0, max) : [];
}

async function completeJson(
  config: AiConfig,
  fetchImpl: FetchLike,
  instructions: string,
  messages: ChatMessage[],
  schema: typeof chatSchema | typeof writingSchema,
  user: string,
  signal?: AbortSignal,
): Promise<Record<string, unknown>> {
  const response = await call(
    config,
    fetchImpl,
    '/chat/completions',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: config.chatModel,
        messages: [{ role: 'system', content: instructions }, ...messages],
        response_format: { type: 'json_schema', json_schema: schema },
        safety_identifier: user,
      }),
    },
    signal,
  );
  if (!response.ok) {
    console.error('OpenAI chat request failed with status', response.status);
    throw upstreamError();
  }
  try {
    const body = (await response.json()) as {
      choices?: { message?: { content?: string | null; refusal?: string | null } }[];
    };
    const content = body.choices?.[0]?.message?.content;
    if (!content) throw new Error('empty');
    return JSON.parse(content) as Record<string, unknown>;
  } catch {
    throw upstreamError();
  }
}

export async function createChatReply(
  config: AiConfig,
  fetchImpl: FetchLike,
  instructions: string,
  messages: ChatMessage[],
  user: string,
  signal?: AbortSignal,
): Promise<ChatReply> {
  const data = await completeJson(
    config,
    fetchImpl,
    instructions,
    messages,
    chatSchema,
    user,
    signal,
  );
  const reply = asText(data.reply);
  if (!reply) throw upstreamError();
  const exercise = data.exercise as Record<string, unknown> | null;
  return {
    reply,
    corrections: parseMistakes(data.corrections),
    examples: strings(data.examples, 3),
    exercise:
      exercise && asText(exercise.instruction)
        ? {
            instruction: asText(exercise.instruction),
            items: strings(exercise.items, 8),
            solutions: strings(exercise.solutions, 8),
          }
        : null,
  };
}

export async function createWritingFeedback(
  config: AiConfig,
  fetchImpl: FetchLike,
  instructions: string,
  text: string,
  user: string,
  signal?: AbortSignal,
): Promise<WritingFeedback> {
  const data = await completeJson(
    config,
    fetchImpl,
    instructions,
    [{ role: 'user', content: text }],
    writingSchema,
    user,
    signal,
  );
  const correctedText = asText(data.correctedText);
  if (!correctedText) throw upstreamError();
  const vocabulary = Array.isArray(data.vocabulary) ? data.vocabulary : [];
  return {
    correctedText,
    estimatedLevel: levels.find((l) => l === data.estimatedLevel) ?? 'A1',
    mistakes: parseMistakes(data.mistakes),
    vocabulary: vocabulary
      .map((v: Record<string, unknown>) => ({
        word: asText(v?.word),
        suggestion: asText(v?.suggestion),
        note: asText(v?.note),
      }))
      .filter((v) => v.word && v.suggestion)
      .slice(0, 8),
    feedback: asText(data.feedback),
    strengths: asText(data.strengths),
  };
}

export type RealtimeSecret = { value: string; expiresAt: number | null };

/**
 * Asks OpenAI for a short-lived key that the browser may use for one voice
 * session. The permanent key stays on the server. If OpenAI refuses the
 * speech-recognition setting, the session is created without it.
 */
export async function createRealtimeSecret(
  config: AiConfig,
  fetchImpl: FetchLike,
  instructions: string,
  user: string,
): Promise<RealtimeSecret & { transcription: boolean }> {
  async function attempt(withTranscription: boolean) {
    const input = withTranscription
      ? { transcription: { model: config.transcribeModel, language: 'de' } }
      : null;
    return call(config, fetchImpl, '/realtime/client_secrets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'OpenAI-Safety-Identifier': user },
      body: JSON.stringify({
        session: {
          type: 'realtime',
          model: config.realtimeModel,
          instructions,
          audio: { output: { voice: config.voice }, ...(input ? { input } : {}) },
        },
      }),
    });
  }

  let transcription = config.transcribeModel !== '';
  let response = await attempt(transcription);
  if (response.status === 400 && transcription) {
    transcription = false;
    response = await attempt(false);
  }
  if (!response.ok) {
    console.error('OpenAI realtime secret request failed with status', response.status);
    throw upstreamError();
  }
  try {
    const body = (await response.json()) as { value?: unknown; expires_at?: unknown };
    if (typeof body.value !== 'string' || !body.value) throw new Error('no value');
    return {
      value: body.value,
      expiresAt: typeof body.expires_at === 'number' ? body.expires_at : null,
      transcription,
    };
  } catch {
    throw upstreamError();
  }
}
