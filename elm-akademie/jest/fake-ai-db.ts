import type { SupabaseClient } from '@supabase/supabase-js';

type Row = Record<string, unknown>;
type Result = { data: unknown; error: { code: string; message: string } | null };

/**
 * An in-memory stand-in for the Supabase client used by the AI routes. It copies
 * the one rule that matters here: a learner only sees and writes their own rows.
 * The real rules are checked against Postgres in supabase/tests/ai_access_rules.sql.
 */
export function createFakeAiBackend() {
  const tables: Record<string, Row[]> = {
    profiles: [],
    learner_preferences: [],
    grammar_mistakes: [],
    completed_exercises: [],
    ai_conversations: [],
    ai_messages: [],
    writing_submissions: [],
  };
  const users = new Map<string, string>(); // token -> user id
  const calls = { rpc: [] as unknown[][], from: [] as string[] };
  let counter = 0;
  let failInserts: string | null = null;

  const ownerColumn = (table: string) =>
    table === 'profiles' ? 'id' : table === 'ai_messages' ? 'user_id' : 'user_id';

  function addUser(id: string, profile: Row = {}, preferences: Row = {}) {
    users.set(`token-${id}`, id);
    tables.profiles!.push({
      id,
      full_name: 'Test',
      current_level: 'A2',
      target_level: 'B1',
      ...profile,
    });
    tables.learner_preferences!.push({ user_id: id, learning_goals: ['dtz'], ...preferences });
    return `token-${id}`;
  }

  function client(token: string) {
    const userId = users.get(token) ?? null;
    const fail = (code: string, message: string): Result => ({
      data: null,
      error: { code, message },
    });

    function builder(table: string) {
      calls.from.push(table);
      let mode: 'select' | 'insert' | 'update' = 'select';
      let payload: Row[] = [];
      let patch: Row = {};
      const filters: [string, unknown][] = [];
      let order: { col: string; asc: boolean } | null = null;
      let max = Infinity;
      let single: 'one' | 'maybe' | null = null;

      const visible = () => tables[table]!.filter((row) => row[ownerColumn(table)] === userId);

      function run(): Result {
        if (!userId) return fail('42501', 'permission denied');
        if (mode === 'insert') {
          if (failInserts === table) return fail('XX000', 'boom');
          const created: Row[] = [];
          for (const row of payload) {
            if (row.user_id !== userId) return fail('42501', 'row-level security');
            if (table === 'ai_messages') {
              const owns = tables.ai_conversations!.some(
                (c) => c.id === row.conversation_id && c.user_id === userId,
              );
              if (!owns) return fail('42501', 'row-level security');
            }
            const full = {
              id: `00000000-0000-4000-8000-${String(++counter).padStart(12, '0')}`,
              created_at: new Date(counter * 1000).toISOString(),
              ...row,
            };
            tables[table]!.push(full);
            created.push(full);
          }
          return finish(created);
        }
        let rows = visible().filter((row) => filters.every(([c, v]) => row[c] === v));
        if (mode === 'update') {
          rows.forEach((row) => Object.assign(row, patch));
          return { data: null, error: null };
        }
        if (order) {
          const { col, asc } = order;
          rows = [...rows].sort(
            (a, b) => (String(a[col]) < String(b[col]) ? -1 : 1) * (asc ? 1 : -1),
          );
        }
        return finish(rows.slice(0, max));
      }

      function finish(rows: Row[]): Result {
        if (single === 'one')
          return rows[0] ? { data: rows[0], error: null } : fail('PGRST116', 'no rows');
        if (single === 'maybe') return { data: rows[0] ?? null, error: null };
        return { data: rows, error: null };
      }

      const api = {
        select: () => api,
        insert: (rows: Row | Row[]) => {
          mode = 'insert';
          payload = Array.isArray(rows) ? rows : [rows];
          return api;
        },
        update: (values: Row) => {
          mode = 'update';
          patch = values;
          return api;
        },
        eq: (col: string, value: unknown) => (filters.push([col, value]), api),
        order: (col: string, options?: { ascending?: boolean }) => (
          (order = { col, asc: options?.ascending ?? true }),
          api
        ),
        limit: (n: number) => ((max = n), api),
        single: () => ((single = 'one'), api),
        maybeSingle: () => ((single = 'maybe'), api),
        then: (resolve: (value: Result) => unknown, reject?: (reason: unknown) => unknown) =>
          Promise.resolve(run()).then(resolve, reject),
      };
      return api;
    }

    return {
      from: builder,
      rpc: async (name: string, args: Row) => {
        calls.rpc.push([name, args, userId]);
        if (!userId) return fail('42501', 'permission denied');
        if (name === 'record_grammar_mistake') {
          const existing = tables.grammar_mistakes!.find(
            (m) => m.user_id === userId && m.category === args.p_category,
          );
          if (existing) existing.occurrences = (existing.occurrences as number) + 1;
          else
            tables.grammar_mistakes!.push({
              user_id: userId,
              category: args.p_category,
              level: args.p_level,
              example_wrong: args.p_wrong,
              example_correct: args.p_correct,
              explanation: args.p_explanation,
              occurrences: 1,
            });
        }
        return { data: null, error: null };
      },
      auth: {
        getUser: async (jwt: string) => {
          const id = users.get(jwt);
          return id
            ? { data: { user: { id } }, error: null }
            : { data: { user: null }, error: { message: 'invalid JWT' } };
        },
      },
    } as unknown as SupabaseClient;
  }

  return {
    tables,
    calls,
    addUser,
    createDb: (_config: unknown, token: string) => client(token) as never,
    failInsertsInto: (table: string | null) => (failInserts = table),
  };
}
