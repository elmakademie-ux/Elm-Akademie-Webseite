import type { AppSupabaseClient } from '@/lib/supabase';

import type { ChatFeedback, Level, Scenario } from './types';

export type ConversationSummary = {
  id: string;
  mode: 'chat' | 'voice' | 'speaking';
  level: Level;
  scenario: Scenario | null;
  title: string | null;
  updatedAt: Date;
};

export type StoredMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  feedback: ChatFeedback | null;
};

export type MistakeSummary = {
  category: string;
  occurrences: number;
  exampleWrong: string | null;
  exampleCorrect: string | null;
};

export type Overview = {
  conversations: ConversationSummary[];
  mistakes: MistakeSummary[];
  exerciseCount: number;
  writingCount: number;
};

// Every query below runs with the learner's own session, so the database only
// returns their rows. The `user_id` filters are a second line of defence.

export async function loadOverview(supabase: AppSupabaseClient, userId: string): Promise<Overview> {
  const [conversations, mistakes, exercises, writing] = await Promise.all([
    supabase
      .from('ai_conversations')
      .select('id,mode,level,scenario,title,updated_at')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .limit(20),
    supabase
      .from('grammar_mistakes')
      .select('category,occurrences,example_wrong,example_correct')
      .eq('user_id', userId)
      .order('occurrences', { ascending: false })
      .limit(10),
    supabase
      .from('completed_exercises')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId),
    supabase
      .from('writing_submissions')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId),
  ]);
  for (const result of [conversations, mistakes, exercises, writing])
    if (result.error) throw result.error;

  return {
    conversations: (conversations.data ?? []).map((row) => ({
      id: row.id,
      mode: row.mode as ConversationSummary['mode'],
      level: row.level as Level,
      scenario: row.scenario as Scenario | null,
      title: row.title,
      updatedAt: new Date(row.updated_at),
    })),
    mistakes: (mistakes.data ?? []).map((row) => ({
      category: row.category,
      occurrences: row.occurrences,
      exampleWrong: row.example_wrong,
      exampleCorrect: row.example_correct,
    })),
    exerciseCount: exercises.count ?? 0,
    writingCount: writing.count ?? 0,
  };
}

export async function loadMessages(
  supabase: AppSupabaseClient,
  conversationId: string,
): Promise<StoredMessage[]> {
  const { data, error } = await supabase
    .from('ai_messages')
    .select('id,role,content,feedback')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
    .limit(200);
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    role: row.role === 'assistant' ? 'assistant' : 'user',
    content: row.content,
    feedback: (row.feedback as ChatFeedback | null) ?? null,
  }));
}

export async function deleteConversation(supabase: AppSupabaseClient, id: string): Promise<void> {
  const { error } = await supabase.from('ai_conversations').delete().eq('id', id);
  if (error) throw error;
}

/** Saves one spoken turn. Voice goes straight to OpenAI, so the app saves the transcript itself. */
export async function saveVoiceMessage(
  supabase: AppSupabaseClient,
  userId: string,
  conversationId: string,
  role: 'user' | 'assistant',
  content: string,
): Promise<void> {
  const { error } = await supabase.from('ai_messages').insert({
    conversation_id: conversationId,
    user_id: userId,
    role,
    content: content.slice(0, 8000),
  });
  if (error) throw error;
  await supabase
    .from('ai_conversations')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', conversationId);
}

export async function finishVoiceExercise(
  supabase: AppSupabaseClient,
  userId: string,
  kind: 'voice' | 'speaking',
  level: Level,
  scenario: Scenario | null,
): Promise<void> {
  const { error } = await supabase
    .from('completed_exercises')
    .insert({ user_id: userId, kind, level, ref: scenario });
  if (error) throw error;
}
