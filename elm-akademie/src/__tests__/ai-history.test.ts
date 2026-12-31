import {
  deleteConversation,
  finishVoiceExercise,
  loadMessages,
  loadOverview,
  saveVoiceMessage,
} from '@/features/ai/history';
import type { AppSupabaseClient } from '@/lib/supabase';

type Call = { table: string; op: string; args: unknown[] };

/** Records the queries and answers with prepared rows. */
function stub(answers: Record<string, { data?: unknown; count?: number; error?: unknown }>) {
  const calls: Call[] = [];
  const from = (table: string) => {
    const answer = answers[table] ?? { data: [] };
    const chain: Record<string, unknown> = {};
    for (const op of ['select', 'insert', 'update', 'delete', 'eq', 'order', 'limit']) {
      chain[op] = (...args: unknown[]) => (calls.push({ table, op, args }), chain);
    }
    chain.then = (resolve: (value: unknown) => unknown) =>
      Promise.resolve({
        data: answer.data ?? null,
        count: answer.count ?? null,
        error: answer.error ?? null,
      }).then(resolve);
    return chain;
  };
  return { client: { from } as unknown as AppSupabaseClient, calls };
}

describe('learning history', () => {
  it('loads conversations, repeated mistakes and counts for one learner', async () => {
    const { client, calls } = stub({
      ai_conversations: {
        data: [
          {
            id: 'c1',
            mode: 'chat',
            level: 'A2',
            scenario: null,
            title: 'Hallo',
            updated_at: '2026-12-30T10:00:00Z',
          },
        ],
      },
      grammar_mistakes: {
        data: [
          {
            category: 'article',
            occurrences: 3,
            example_wrong: 'der Hund',
            example_correct: 'den Hund',
          },
        ],
      },
      completed_exercises: { count: 4 },
      writing_submissions: { count: 2 },
    });
    const overview = await loadOverview(client, 'user-a');

    expect(overview.conversations[0]).toMatchObject({ id: 'c1', level: 'A2', title: 'Hallo' });
    expect(overview.mistakes[0]).toMatchObject({ category: 'article', occurrences: 3 });
    expect(overview.exerciseCount).toBe(4);
    expect(overview.writingCount).toBe(2);
    const filters = calls.filter((c) => c.op === 'eq');
    expect(filters).toHaveLength(4);
    expect(filters.every((c) => c.args[0] === 'user_id' && c.args[1] === 'user-a')).toBe(true);
  });

  it('fails loudly if a query fails, so the screen can show an error', async () => {
    const { client } = stub({ grammar_mistakes: { error: new Error('boom') } });
    await expect(loadOverview(client, 'user-a')).rejects.toThrow('boom');
  });

  it('loads the messages of a conversation in order', async () => {
    const { client, calls } = stub({
      ai_messages: {
        data: [
          { id: 'm1', role: 'user', content: 'Hallo', feedback: null },
          { id: 'm2', role: 'assistant', content: 'Hi', feedback: { corrections: [] } },
        ],
      },
    });
    const messages = await loadMessages(client, 'c1');
    expect(messages.map((m) => m.role)).toEqual(['user', 'assistant']);
    expect(calls.find((c) => c.op === 'order')!.args).toEqual(['created_at', { ascending: true }]);
  });

  it('saves a spoken turn for the learner and touches the conversation', async () => {
    const { client, calls } = stub({});
    await saveVoiceMessage(client, 'user-a', 'c1', 'user', 'x'.repeat(9000));
    const insert = calls.find((c) => c.table === 'ai_messages' && c.op === 'insert')!;
    expect(insert.args[0]).toMatchObject({
      conversation_id: 'c1',
      user_id: 'user-a',
      role: 'user',
    });
    expect((insert.args[0] as { content: string }).content.length).toBe(8000);
    expect(calls.some((c) => c.table === 'ai_conversations' && c.op === 'update')).toBe(true);
  });

  it('records a finished voice exercise', async () => {
    const { client, calls } = stub({});
    await finishVoiceExercise(client, 'user-a', 'speaking', 'B1', 'doctor');
    expect(calls[0]).toMatchObject({ table: 'completed_exercises', op: 'insert' });
    expect(calls[0]!.args[0]).toEqual({
      user_id: 'user-a',
      kind: 'speaking',
      level: 'B1',
      ref: 'doctor',
    });
  });

  it('reports a failed delete', async () => {
    const { client } = stub({ ai_conversations: { error: new Error('denied') } });
    await expect(deleteConversation(client, 'c1')).rejects.toThrow('denied');
  });
});
