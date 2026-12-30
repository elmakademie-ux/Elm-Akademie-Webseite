import { createHash } from 'node:crypto';

import { authenticate, createUserDb, type CreateDb, type LearnerSession } from './auth';
import { ConfigError, readAiConfig, type AiConfig } from './config';
import type { ChatMessage, Level } from './domain';
import { errorResponse, HttpError, json, readJson } from './http';
import { loadMemory, recordMistakes, resolveLevel } from './memory';
import {
  createChatReply,
  createRealtimeSecret,
  createWritingFeedback,
  type FetchLike,
} from './openai';
import {
  chatInstructions,
  speedInstruction,
  voiceInstructions,
  writingInstructions,
} from './prompts';
import { checkRate } from './rate-limit';
import { parseChatRequest, parseRealtimeRequest, parseWritingRequest } from './requests';
import { limits, speeds } from './domain';

export type Deps = {
  config?: () => AiConfig;
  fetch?: FetchLike;
  createDb?: CreateDb;
  rateLimit?: typeof checkRate;
};

type Route = (
  request: Request,
  config: AiConfig,
  deps: Required<Omit<Deps, 'config'>>,
  session: LearnerSession,
) => Promise<Response>;

/** Shared steps: settings, post only, sign-in, rate limit, errors without details. */
function route(name: string, max: number, handle: Route) {
  return async (request: Request, deps: Deps = {}): Promise<Response> => {
    try {
      if (request.method !== 'POST') {
        throw new HttpError(405, 'method_not_allowed', 'Nur POST ist erlaubt.', { Allow: 'POST' });
      }
      let config: AiConfig;
      try {
        config = (deps.config ?? readAiConfig)();
      } catch (error) {
        if (error instanceof ConfigError) {
          console.error('AI route is not configured:', error.message);
          throw new HttpError(503, 'not_configured', 'Der KI-Lehrer ist noch nicht eingerichtet.');
        }
        throw error;
      }
      const full = {
        fetch: deps.fetch ?? fetch,
        createDb: deps.createDb ?? createUserDb,
        rateLimit: deps.rateLimit ?? checkRate,
      };
      const session = await authenticate(request, config, full.createDb);
      full.rateLimit(`${name}:${session.userId}`, max, 60_000);
      return await handle(request, config, full, session);
    } catch (error) {
      if (error instanceof HttpError) return errorResponse(error);
      console.error(`AI route ${name} failed`, error instanceof Error ? error.name : 'unknown');
      return errorResponse(new HttpError(500, 'server_error', 'Etwas ist schiefgelaufen.'));
    }
  };
}

/** A stable, anonymous ID for OpenAI's abuse monitoring. */
const safetyId = (userId: string) => createHash('sha256').update(userId).digest('hex');

const titleOf = (text: string) => (text.length > 60 ? `${text.slice(0, 57)}...` : text);

export const handleChat = route('chat', 20, async (request, config, deps, session) => {
  const input = parseChatRequest(await readJson(request));
  const memory = await loadMemory(session);
  const level = resolveLevel(input.level, memory);

  let conversationId = input.conversationId;
  let history: ChatMessage[] = [];
  if (conversationId) {
    const found = await session.db
      .from('ai_conversations')
      .select('id')
      .eq('id', conversationId)
      .eq('mode', 'chat')
      .maybeSingle();
    if (!found.data) throw new HttpError(404, 'not_found', 'Dieses Gespräch gibt es nicht.');
    const rows = await session.db
      .from('ai_messages')
      .select('role,content')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: false })
      .limit(limits.chatHistoryMessages);
    history = (rows.data ?? []).reverse().map((row) => ({
      role: row.role === 'assistant' ? 'assistant' : 'user',
      content: row.content,
    }));
  }

  const result = await createChatReply(
    config,
    deps.fetch,
    chatInstructions(level, memory),
    [...history, { role: 'user', content: input.message }],
    safetyId(session.userId),
    request.signal,
  );

  let saved = true;
  try {
    if (!conversationId) {
      const created = await session.db
        .from('ai_conversations')
        .insert({ user_id: session.userId, mode: 'chat', level, title: titleOf(input.message) })
        .select('id')
        .single();
      if (created.error) throw created.error;
      conversationId = created.data.id;
    }
    const { error } = await session.db.from('ai_messages').insert([
      {
        conversation_id: conversationId,
        user_id: session.userId,
        role: 'user',
        content: input.message,
      },
      {
        conversation_id: conversationId,
        user_id: session.userId,
        role: 'assistant',
        content: result.reply,
        feedback: {
          corrections: result.corrections,
          examples: result.examples,
          exercise: result.exercise,
        },
      },
    ]);
    if (error) throw error;
    await session.db
      .from('ai_conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId);
    await recordMistakes(session, level, result.corrections);
  } catch (error) {
    saved = false;
    console.warn('The conversation could not be saved', error instanceof Error ? error.name : '');
  }

  return json({
    conversationId: conversationId ?? null,
    level,
    saved,
    ...result,
  });
});

export const handleWriting = route('writing', 10, async (request, config, deps, session) => {
  const input = parseWritingRequest(await readJson(request));
  const memory = await loadMemory(session);
  const level: Level = resolveLevel(input.level, memory);

  const result = await createWritingFeedback(
    config,
    deps.fetch,
    writingInstructions(level, memory),
    input.text,
    safetyId(session.userId),
    request.signal,
  );

  let saved = true;
  try {
    const { error } = await session.db.from('writing_submissions').insert({
      user_id: session.userId,
      level,
      original_text: input.text,
      corrected_text: result.correctedText,
      feedback: result,
    });
    if (error) throw error;
    await session.db
      .from('completed_exercises')
      .insert({ user_id: session.userId, kind: 'writing', level, ref: 'writing-assistant' });
    await recordMistakes(session, level, result.mistakes);
  } catch (error) {
    saved = false;
    console.warn('The text could not be saved', error instanceof Error ? error.name : '');
  }

  return json({ level, saved, ...result });
});

export const handleRealtimeToken = route('realtime', 6, async (request, config, deps, session) => {
  const input = parseRealtimeRequest(await readJson(request));
  const memory = await loadMemory(session);
  const level = resolveLevel(input.level, memory);
  const instructions = voiceInstructions(level, input.mode, input.scenario, input.speed, memory);

  const secret = await createRealtimeSecret(
    config,
    deps.fetch,
    instructions,
    safetyId(session.userId),
  );

  const created = await session.db
    .from('ai_conversations')
    .insert({ user_id: session.userId, mode: input.mode, level, scenario: input.scenario })
    .select('id')
    .single();
  if (created.error) {
    console.warn('The voice conversation could not be saved', created.error.code);
  }

  // Only the short-lived secret leaves the server. The permanent key never does.
  return json({
    clientSecret: secret.value,
    expiresAt: secret.expiresAt,
    model: config.realtimeModel,
    transcription: secret.transcription,
    conversationId: created.data?.id ?? null,
    level,
    instructions,
    speedHints: Object.fromEntries(speeds.map((speed) => [speed, speedInstruction(speed)])),
  });
});
