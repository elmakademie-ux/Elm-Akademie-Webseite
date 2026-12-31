# AI Lehrer (Phase 4)

Chat, writing assistant and live voice practice, with a memory per learner.

## What works where

| Function                       | Web                         | Android and iOS app              |
| ------------------------------ | --------------------------- | -------------------------------- |
| Chat teacher                   | yes                         | yes, needs `EXPO_PUBLIC_API_URL` |
| Writing assistant              | yes                         | yes, needs `EXPO_PUBLIC_API_URL` |
| Live voice and speaking scenes | yes (WebRTC in the browser) | **no**, the screen says so       |
| Learning history and memory    | yes                         | yes                              |
| Video avatar                   | **not built**               | **not built**                    |

Live voice needs WebRTC. Expo Go does not include it, so the phone app would need a development build with `react-native-webrtc` and a native `voice-session`. That is not part of this phase. The avatar on the screen is a voice indicator; a talking-face video avatar is only prepared as an extension point (`src/features/ai/avatar.tsx`).

## Setup

1. Run the new migration `supabase/migrations/20261230000100_ai_teacher.sql` (after the three earlier ones), then `supabase/tests/ai_access_rules.sql`. The last line must say `All AI access rule checks passed`.
2. Create an OpenAI API key. Put it in `.env.local` as `OPENAI_API_KEY`. It is read by the server only, at request time. It never starts with `EXPO_PUBLIC_`, so it is not built into the app.
3. Check the model names against your OpenAI account. The defaults (`gpt-6.3-astra`, `gpt-realtime-2.1`, `gpt-4o-mini-transcribe`) follow OpenAI's documentation at the time of writing. Override them with `OPENAI_CHAT_MODEL`, `OPENAI_REALTIME_MODEL` and `OPENAI_REALTIME_TRANSCRIBE_MODEL` if they changed or are not enabled for you.
4. Web: `npm run web`, or deploy with `npm run build:web` to a host that runs the server output (the API routes need a server, not only static files). Set `OPENAI_API_KEY` and the Supabase variables in the host's settings.
5. Phone app: set `EXPO_PUBLIC_API_URL` to the address of the deployed web app.

Without `OPENAI_API_KEY` the routes answer 503 and the app shows "Der AI Lehrer ist noch nicht eingerichtet".

## How it is built

```
App ── Bearer <Supabase access token> ──► /api/ai/chat | writing | realtime-token
                                              │ 1. Supabase checks the token (getUser)
                                              │ 2. rate limit per learner
                                              │ 3. reads the learner's memory with THEIR token (RLS)
                                              │ 4. calls OpenAI with the permanent key
                                              ▼
                                           OpenAI Chat Completions / Realtime client secret
Browser ── short-lived key (ek_…) ──► OpenAI Realtime (WebRTC), audio goes directly
```

- **Permanent key:** only on the server (`src/server/ai`). Responses contain no key; tests check this. ESLint stops app code from importing `src/server`.
- **Voice:** `POST /api/ai/realtime-token` asks OpenAI for a client secret (short-lived) with the level, scenario and speaking speed written into the instructions. The browser connects to OpenAI with that secret only.
- **Identity:** the server takes the user from the verified token, never from the request body. Database access uses the learner's own token, so Row Level Security applies; the service key is not used.
- **Prompt injection:** learner text is sent as a user message; the system instructions tell the model to treat it as learning material only.
- **Errors:** OpenAI errors are logged by status code only and answered with a neutral message (502). Nothing from OpenAI's error text reaches the app.
- **Rate limits:** 20 chat, 10 writing, 6 voice-token requests per minute and learner, in the memory of one server instance. Set a spending limit in your OpenAI account too.

## Database (all rows are per learner, Row Level Security on)

| Table                 | Content                                                                     |
| --------------------- | --------------------------------------------------------------------------- |
| `ai_conversations`    | Mode (chat, voice, speaking), level, scenario, title                        |
| `ai_messages`         | Messages with the teacher's feedback (cannot be edited or deleted singly)   |
| `grammar_mistakes`    | One row per learner and mistake category with a counter (repeated mistakes) |
| `completed_exercises` | Finished writing, chat and voice exercises                                  |
| `writing_submissions` | Submitted texts with the corrected version and feedback                     |

Learner level and goals come from the existing `profiles` and `learner_preferences`. A learner can delete their conversations and texts; deleting the account deletes everything.

## Tests

```sh
npm run check                         # types, lint, format, 178 unit and screen tests
psql … -f supabase/tests/ai_access_rules.sql   # database access rules, against Postgres
```

End-to-end in a browser, against local fakes of OpenAI and Supabase (no real service, no cost):

```sh
node scripts/e2e/fake-backends.mjs &
EXPO_PUBLIC_SUPABASE_URL=http://localhost:4102 EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_fake \
  OPENAI_API_KEY=sk-fake-permanent-key-do-not-leak OPENAI_BASE_URL=http://localhost:4101/v1 \
  npx expo start --web --port 8099 &
NODE_PATH=$(npm root -g) node scripts/e2e/run.mjs     # needs Playwright
```

The fakes copy the parts of the OpenAI and Supabase APIs the app uses. They show that the app talks to them correctly, not that the real services accept those calls. Test with real keys before going live: one chat message, one text, one voice conversation.
