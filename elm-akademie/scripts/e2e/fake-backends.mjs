// Local stand-ins for OpenAI and Supabase, for end-to-end checks only.
// They copy the parts of both APIs that the app uses. They prove that the app
// talks to them correctly; they do NOT prove that the real services accept it.
//
//   node scripts/e2e/fake-backends.mjs      (OpenAI on :4101, Supabase on :4102)
import { createServer } from 'node:http';

export const OPENAI_KEY = 'sk-fake-permanent-key-do-not-leak';
export const ACCOUNT = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'maryam@example.com',
  password: 'sicheres-wort',
};

const state = {
  openaiLog: [],
  tables: {
    profiles: [
      {
        id: ACCOUNT.id,
        email: ACCOUNT.email,
        full_name: 'Maryam Karimi',
        current_level: 'A2',
        target_level: 'B1',
        onboarding_completed_at: '2026-12-28T10:00:00Z',
        created_at: '2026-12-28T10:00:00Z',
        updated_at: '2026-12-28T10:00:00Z',
      },
    ],
    learner_preferences: [
      {
        user_id: ACCOUNT.id,
        learning_goals: ['dtz'],
        study_days: [1, 3],
        minutes_per_day: 30,
        created_at: '2026-12-28T10:00:00Z',
        updated_at: '2026-12-28T10:00:00Z',
      },
    ],
    ai_conversations: [],
    ai_messages: [],
    grammar_mistakes: [],
    completed_exercises: [],
    writing_submissions: [],
  },
};

const send = (res, status, body, headers = {}) => {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(body === undefined ? undefined : JSON.stringify(body));
};
const readBody = (req) =>
  new Promise((resolve) => {
    let d = '';
    req.on('data', (c) => (d += c));
    req.on('end', () => resolve(d));
  });

// ------------------------------------------------------------------ OpenAI
const chatReply = {
  reply: 'Sehr gut! Was hast du heute gemacht?',
  corrections: [
    {
      original: 'ich habe der Hund',
      corrected: 'ich habe den Hund',
      explanation: 'Nach „haben“ steht der Akkusativ: den.',
      category: 'article',
    },
  ],
  examples: ['Ich sehe den Mann.'],
  exercise: {
    instruction: 'Setze den Artikel ein.',
    items: ['Ich kaufe ___ Apfel.'],
    solutions: ['einen'],
  },
};
const writingReply = {
  correctedText: 'Sehr geehrte Damen und Herren, ich möchte meinen Termin absagen.',
  estimatedLevel: 'A2',
  mistakes: [
    {
      original: 'ich möchte absagen mein Termin',
      corrected: 'ich möchte meinen Termin absagen',
      explanation: 'Das trennbare Verb steht am Ende.',
      category: 'word_order',
    },
  ],
  vocabulary: [{ word: 'Termin', suggestion: 'Arzttermin', note: 'genauer' }],
  feedback: 'Gut verständlich. Achte auf die Satzstellung.',
  strengths: 'Höfliche Anrede.',
};

const openai = createServer(async (req, res) => {
  const body = await readBody(req);
  state.openaiLog.push({
    method: req.method,
    url: req.url,
    authorization: req.headers.authorization,
    safety: req.headers['openai-safety-identifier'],
    body,
  });
  if (req.headers.authorization !== `Bearer ${OPENAI_KEY}`)
    return send(res, 401, { error: { message: `Incorrect API key provided: ${OPENAI_KEY}` } });
  if (req.url === '/v1/chat/completions') {
    const json = JSON.parse(body);
    const name = json.response_format?.json_schema?.name;
    return send(res, 200, {
      choices: [
        {
          message: {
            content: JSON.stringify(name === 'writing_feedback' ? writingReply : chatReply),
          },
        },
      ],
    });
  }
  if (req.url === '/v1/realtime/client_secrets') {
    return send(res, 200, {
      value: 'ek_fake_short_lived',
      expires_at: Math.floor(Date.now() / 1000) + 60,
      session: {},
    });
  }
  send(res, 404, { error: { message: 'not found' } });
});

// ---------------------------------------------------------------- Supabase
const owner = (table) => (table === 'profiles' ? 'id' : 'user_id');
const userOf = (req) => {
  const m = /^Bearer tok-(.+)$/.exec(req.headers.authorization ?? '');
  return m && m[1] === ACCOUNT.email ? ACCOUNT.id : null;
};
let counter = 0;

const supabase = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': '*',
    'Access-Control-Expose-Headers': '*',
  };
  if (req.method === 'OPTIONS') return send(res, 204, undefined, cors);
  const body = await readBody(req);
  const out = (status, payload, extra = {}) => send(res, status, payload, { ...cors, ...extra });

  if (url.pathname === '/auth/v1/token') {
    const { email, password } = JSON.parse(body || '{}');
    if (email !== ACCOUNT.email || password !== ACCOUNT.password)
      return out(400, { error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
    const user = {
      id: ACCOUNT.id,
      email,
      aud: 'authenticated',
      role: 'authenticated',
      app_metadata: {},
      user_metadata: {},
      created_at: '2026-12-28T10:00:00Z',
    };
    return out(200, {
      access_token: `tok-${email}`,
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      refresh_token: 'refresh',
      user,
    });
  }
  if (url.pathname === '/auth/v1/user') {
    const id = userOf(req);
    return id
      ? out(200, { id, email: ACCOUNT.email, aud: 'authenticated', role: 'authenticated' })
      : out(401, { error_code: 'bad_jwt', msg: 'invalid JWT' });
  }
  if (url.pathname === '/auth/v1/logout') return out(204, undefined);

  if (url.pathname === '/_state') return out(200, state);

  const userId = userOf(req);
  if (!url.pathname.startsWith('/rest/v1/')) return out(404, {});
  if (!userId) return out(401, { code: 'PGRST301', message: 'JWT invalid' });
  const name = url.pathname.slice('/rest/v1/'.length);

  if (name.startsWith('rpc/')) {
    const args = JSON.parse(body || '{}');
    if (name === 'rpc/record_grammar_mistake') {
      const rows = state.tables.grammar_mistakes;
      const found = rows.find((r) => r.user_id === userId && r.category === args.p_category);
      if (found) found.occurrences += 1;
      else
        rows.push({
          user_id: userId,
          category: args.p_category,
          level: args.p_level,
          example_wrong: args.p_wrong,
          example_correct: args.p_correct,
          explanation: args.p_explanation,
          occurrences: 1,
          last_seen_at: new Date().toISOString(),
        });
    }
    return out(204, undefined);
  }

  const table = state.tables[name];
  if (!table) return out(404, { code: '42P01', message: 'no such table' });
  const filters = [...url.searchParams]
    .filter(([k]) => !['select', 'order', 'limit', 'on_conflict'].includes(k))
    .map(([k, v]) => [k, v.replace(/^eq\./, '')]);
  const visible = () =>
    table.filter((r) => r[owner(name)] === userId && filters.every(([k, v]) => String(r[k]) === v));
  const single = /vnd\.pgrst\.object/.test(req.headers.accept ?? '');

  if (req.method === 'GET' || req.method === 'HEAD') {
    let rows = visible();
    const order = url.searchParams.get('order');
    if (order) {
      const [col, dir] = order.split('.');
      rows = [...rows].sort(
        (a, b) =>
          (String(a[col]) < String(b[col]) ? -1 : String(a[col]) > String(b[col]) ? 1 : 0) *
          (dir === 'desc' ? -1 : 1),
      );
    }
    const total = rows.length;
    const limit = Number(url.searchParams.get('limit') ?? Infinity);
    rows = rows.slice(0, limit);
    const range = { 'Content-Range': `0-${Math.max(total - 1, 0)}/${total}` };
    if (req.method === 'HEAD') return out(200, undefined, range);
    if (single)
      return rows.length === 1
        ? out(200, rows[0], range)
        : out(406, { code: 'PGRST116', message: 'The result contains 0 rows' });
    return out(200, rows, range);
  }
  if (req.method === 'POST') {
    const items = [].concat(JSON.parse(body));
    const created = [];
    for (const item of items) {
      if (item.user_id !== userId)
        return out(403, { code: '42501', message: 'new row violates row-level security policy' });
      if (
        name === 'ai_messages' &&
        !state.tables.ai_conversations.some(
          (c) => c.id === item.conversation_id && c.user_id === userId,
        )
      )
        return out(403, { code: '42501', message: 'new row violates row-level security policy' });
      const row = {
        id: `00000000-0000-4000-8000-${String(++counter).padStart(12, '0')}`,
        created_at: new Date(Date.now() + counter).toISOString(),
        updated_at: new Date().toISOString(),
        ...item,
      };
      table.push(row);
      created.push(row);
    }
    if (!/return=representation/.test(req.headers.prefer ?? '')) return out(201, undefined);
    return out(201, single ? created[0] : created);
  }
  if (req.method === 'PATCH') {
    const rows = visible();
    rows.forEach((r) => Object.assign(r, JSON.parse(body)));
    return out(204, undefined);
  }
  if (req.method === 'DELETE') {
    for (const r of visible()) table.splice(table.indexOf(r), 1);
    if (name === 'ai_conversations')
      state.tables.ai_messages = state.tables.ai_messages.filter((m) =>
        state.tables.ai_conversations.some((c) => c.id === m.conversation_id),
      );
    return out(204, undefined);
  }
  out(405, {});
});

openai.listen(4101);
supabase.listen(4102);
console.log('fake OpenAI on :4101, fake Supabase on :4102');
