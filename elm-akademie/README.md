# ELM Akademie

German learning platform for CEFR levels A1 to B2, for web, Android and iOS. Built with Expo SDK 58, React Native, TypeScript and Expo Router.

**Status: Phase 4 (AI Lehrer) on top of Phase 2 and the first lessons.** The AI teacher needs an OpenAI key, see [docs/AI_TEACHER.md](docs/AI_TEACHER.md).

**Earlier status: Phase 2 plus first lessons.** Wortschatz (A1 Wohnung with article quiz), Lesen (A1 Tagesablauf), Schreiben (B1 DTZ model emails) and a Videos page with all 21 lesson videos by category are filled with content from `../videos`. Videos: see `EXPO_PUBLIC_VIDEO_BASE_URL` in `.env.example`.

**Old status: Phase 2.** Accounts, onboarding, learner profile and a personal dashboard work. There are no lessons, exams or AI yet, and each page says so.

## Start

You need Node.js 22 or newer.

```sh
npm install
npm run web        # http://localhost:8081
npm run android    # Android emulator, or Expo Go on a phone
npm run ios        # iOS simulator (macOS only), or Expo Go on an iPhone
```

To use a real phone, run `npm start` and scan the QR code with Expo Go.

Accounts need a Supabase project: follow [docs/SUPABASE.md](docs/SUPABASE.md). Until then, the app opens as a preview without accounts.

## Commands

| Command                  | What it does                             |
| ------------------------ | ---------------------------------------- |
| `npm run check`          | Type check, lint, format check and tests |
| `npm test`               | Tests only                               |
| `npm run format`         | Formats all files                        |
| `npm run check:supabase` | Checks the connected Supabase project    |
| `npm run build:web`      | Builds the web app and API into `dist/`  |
| `npm run serve:web`      | Serves that build locally                |

## Pages

| Path                                                | Page                                                                   |
| --------------------------------------------------- | ---------------------------------------------------------------------- |
| `/`                                                 | Home (dashboard)                                                       |
| `/lernen`                                           | Learning modules and levels                                            |
| `/lernen/[modul]`                                   | `wortschatz`, `grammatik`, `lesen`, `hoeren`, `schreiben`, `sprechen`  |
| `/ai-lehrer`                                        | AI Lehrer: Chat, Sprechen, Schreiben, Verlauf (see docs/AI_TEACHER.md) |
| `/pruefungen`                                       | Prüfungen                                                              |
| `/profil`, `/profil/bearbeiten`                     | Profil                                                                 |
| `/anmelden`, `/registrieren`, `/passwort-vergessen` | Sign-in                                                                |
| `/bestaetigen`, `/passwort-neu`                     | Targets of email links                                                 |
| `/onboarding`                                       | First steps after registration                                         |
| `/design-system`                                    | All components, in development only                                    |
| `/api/health`                                       | Backend check                                                          |

## More

- [Architecture](docs/ARCHITECTURE.md): folders, backend, keys, how to add things
- [AI Lehrer](docs/AI_TEACHER.md): OpenAI setup, voice, memory, tests
- [Supabase](docs/SUPABASE.md): setup, environment variables, database, sessions
- [Design system](docs/DESIGN_SYSTEM.md): colours, type, components
