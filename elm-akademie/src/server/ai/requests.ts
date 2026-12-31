import {
  levels,
  limits,
  scenarios,
  speeds,
  voiceModes,
  type Level,
  type Scenario,
  type Speed,
  type VoiceMode,
} from './domain';
import { HttpError } from './http';

const bad = (message: string) => new HttpError(400, 'invalid_request', message);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function object(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw bad('Die Anfrage hat ein falsches Format.');
  }
  return value as Record<string, unknown>;
}

function oneOf<T extends string>(
  options: readonly T[],
  value: unknown,
  name: string,
): T | undefined {
  if (value === undefined || value === null) return undefined;
  const found = options.find((option) => option === value);
  if (!found) throw bad(`Ungültiger Wert für ${name}.`);
  return found;
}

function text(value: unknown, max: number, name: string): string {
  if (typeof value !== 'string') throw bad(`${name} fehlt.`);
  const trimmed = value.trim();
  if (!trimmed) throw bad(`${name} ist leer.`);
  if (trimmed.length > max) throw bad(`${name} ist zu lang (höchstens ${max} Zeichen).`);
  return trimmed;
}

export type ChatRequest = { message: string; level?: Level; conversationId?: string };
export function parseChatRequest(body: unknown): ChatRequest {
  const data = object(body);
  const conversationId = data.conversationId;
  if (conversationId !== undefined && conversationId !== null) {
    if (typeof conversationId !== 'string' || !uuid.test(conversationId)) {
      throw bad('Ungültige Gesprächs-ID.');
    }
  }
  return {
    message: text(data.message, limits.chatMessageChars, 'Die Nachricht'),
    level: oneOf(levels, data.level, 'level'),
    conversationId: (conversationId as string | null | undefined) ?? undefined,
  };
}

export type WritingRequest = { text: string; level?: Level };
export function parseWritingRequest(body: unknown): WritingRequest {
  const data = object(body);
  return {
    text: text(data.text, limits.writingChars, 'Der Text'),
    level: oneOf(levels, data.level, 'level'),
  };
}

export type RealtimeRequest = {
  mode: VoiceMode;
  level?: Level;
  scenario: Scenario | null;
  speed: Speed;
};
export function parseRealtimeRequest(body: unknown): RealtimeRequest {
  const data = object(body);
  const mode = oneOf(voiceModes, data.mode, 'mode') ?? 'voice';
  const scenario = oneOf(scenarios, data.scenario, 'scenario') ?? null;
  if (mode === 'speaking' && !scenario) throw bad('Wähle ein Szenario.');
  return {
    mode,
    level: oneOf(levels, data.level, 'level'),
    scenario: mode === 'speaking' ? scenario : null,
    speed: oneOf(speeds, data.speed, 'speed') ?? 'normal',
  };
}
