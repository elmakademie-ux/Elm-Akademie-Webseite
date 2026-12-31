# Architecture

## Folders

```
src/
  app/              Routes. Every file is a page; keep them thin.
    (tabs)/         The five main sections
    (auth)/         Sign-in, registration, forgotten password
    api/            Backend endpoints (*+api.ts)
  components/
    ui/             Reusable components without knowledge of the subject
    navigation/     Main navigation
    brand/          Logo placeholder
  features/         Subject areas: auth, learner, learning, progress
  hooks/  i18n/  theme/
  lib/              Supabase client
  server/           Server-only code
  __tests__/
supabase/           Database migrations, access tests, email templates
```

Dependencies point one way: `app` uses `features`, which use `components/ui`, which uses `theme`. The one exception is a type: `features/learning/catalog.ts` uses `IconName` from the UI layer.

## Backend

Endpoints are Expo Router API routes. They run on Node.js, in the same project as the app. `src/app/api/health+api.ts` is the first one: the route file stays small and calls a function in `src/server`.

The web build therefore needs a Node.js host. It is not a folder of static files. The Android and iOS apps will need the public address of that host before they can call the API; this is not set up yet.

## Keys

Anything that starts with `EXPO_PUBLIC_` is built into the app and visible to everyone.

- Secret keys, such as the OpenAI key, are read only in `src/server`. The app calls our API, and our API calls OpenAI.
- ESLint reports an error when app code imports from `src/server`.
- `src/lib/supabase-config.ts` refuses a Supabase secret key in the public setting.
- `.env` files are ignored by Git, except `.env.example`.

Every new table needs Row Level Security and explicit grants, as in the existing migrations. The publishable key is public, so those rules are what protects learner data.

## Accounts

`AuthProvider` holds the sign-in state and the learner's profile. Pages use `useAuth()` and `useLearner()`; `src/app/_layout.tsx` decides which pages are open. Details are in [SUPABASE.md](SUPABASE.md).

## Learner data

`useLearningProgress()` returns `null` until real data exists, and the dashboard then shows "Keine Daten". Do not return sample values there. `ProgressBar` treats `null` (no data) and `0` (nothing done yet) differently.

## Languages

All interface text is in `src/i18n/de.ts`. Styles use `start` and `end` instead of `left` and `right`, which prepares the layout for Dari and Pashto. Right-to-left layout has not been tested, and Lexend has no Arabic script, so those languages will need a second font.

## Adding things

- **Page:** add a file in `src/app` and its texts in `src/i18n/de.ts`.
- **Learning module:** add it to `src/features/learning/catalog.ts` and its texts under `modules`. The type check reports missing texts.
- **Main section:** add a route in `src/app/(tabs)` and an entry in `src/components/navigation/nav-items.ts`.
- **Package:** use `npx expo install <name>`, which picks the version that fits the SDK.

## Decisions

- **One custom navigation** (`expo-router/ui`) instead of the system tab bar, so phones, tablets and desktop share one component. Expo calls this API experimental.
- **Icons** come from `expo-symbols`: SF Symbols on iOS, Material Symbols elsewhere.
- **Light theme only**, as in the brief. Components use semantic colour names, so a dark theme can be added in `src/theme`.
- **App ID** `de.elmakademie.app` in `app.json` is a suggestion. It cannot be changed after the first store release.
