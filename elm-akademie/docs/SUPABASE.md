# Supabase setup

Accounts and learner profiles need a Supabase project. Without one, `npm run web` opens a preview of the app with a notice, and a published app stays closed.

## 1. Create the project

Create a project at [supabase.com](https://supabase.com). Choose a region in the EU, for example Frankfurt, because learner data is personal data.

## 2. Create the tables

Use **one** of these ways, not both.

**In the browser:** open the SQL Editor and run the four files from `supabase/migrations` one after the other, in the order of their numbers:

1. `20261228000100_profiles.sql`
2. `20261228000200_learner_preferences.sql`
3. `20261228000300_learner_functions.sql`
4. `20261230000100_ai_teacher.sql` (AI teacher memory, see AI_TEACHER.md)

**With the command line:**

```sh
npx supabase init
npx supabase login
npx supabase link
npx supabase db push
```

Then run `supabase/tests/access_rules.sql` in the SQL Editor. The last line must say `All access rule checks passed`. Then run `supabase/tests/ai_access_rules.sql` the same way; it must say `All AI access rule checks passed`. The script undoes its own test data.

## 3. Set up sign-in

In the project's **Authentication** settings:

| Setting                 | Value                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------- |
| Email provider          | On                                                                                    |
| Confirm email           | On                                                                                    |
| Minimum password length | 8 (the app checks for 8 too)                                                          |
| Site URL                | The address of the web app, for now `http://localhost:8081`                           |
| Redirect URLs           | `http://localhost:8081/**`, `elmakademie://**`, later also `https://<your domain>/**` |

Redirect URLs decide where email links may lead. If one is missing, the link opens the Site URL and the confirmation page does not appear. To test links with Expo Go, also add the `exp://` address that `npm start` shows, followed by `/**`. Remove it before the app goes live.

## 4. Set up emails

Supabase's built-in email service is only for trying things out: it sends to members of your Supabase organization only, and at most 2 emails per hour. For real learners, enter your own email service under **SMTP settings**. Its password belongs in Supabase only, never in this project.

Then replace two templates under **Emails**. The subject is in the first line of each file.

| Template in Supabase | File                              |
| -------------------- | --------------------------------- |
| Confirm signup       | `supabase/templates/confirm.html` |
| Reset password       | `supabase/templates/reset.html`   |

Newer projects on the free plan can only change templates after an own email service is set up. The app also works with Supabase's default templates, with one limit: a password link then only works in the browser or app where it was requested.

## 5. Connect the app

Copy `.env.example` to `.env.local` and fill in two values from the project's API settings:

| Variable                               | Value                                     | Secret?    |
| -------------------------------------- | ----------------------------------------- | ---------- |
| `EXPO_PUBLIC_SUPABASE_URL`             | Project URL                               | No, public |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (or the older `anon` key) | No, public |

Never use the secret key or the `service_role` key here. The app refuses them.

Restart the app and check the connection:

```sh
npm run check:supabase
npm run web
```

## 6. Test with the real project

Use your own email address, which must belong to a member of the Supabase organization until you have set up SMTP.

1. Register. The email arrives and its link opens "Deine E-Mail ist bestätigt".
2. Go through the five steps. The dashboard shows your name and target.
3. Reload the page. You are still signed in.
4. Open **Profil**, change something, save and reload. The change is still there.
5. Sign out. `/profil` now leads to the sign-in page.
6. Sign in with a wrong password, then with the right one.
7. Request a new password and set it with the link.
8. Repeat steps 1 to 7 on an Android phone and an iPhone.

# How it works

## Database

| Table                 | Content                                                                 |
| --------------------- | ----------------------------------------------------------------------- |
| `profiles`            | Name, email, current and target level, end of onboarding, creation date |
| `learner_preferences` | Learning goals, study days, minutes per day                             |

- A trigger creates both rows with the account. The app cannot insert or delete rows.
- Row Level Security limits reading and updating to the learner's own row. Guests have no access at all.
- Learners cannot change their ID, email or creation date in the tables. The email is copied from the account.
- The database checks levels, goals, days and minutes itself, and refuses a target below the current level.
- `complete_onboarding` and `update_learner` save both tables together or not at all. They run with the learner's own rights.
- Deleting an account deletes both rows.

The options are listed twice, in the migrations and in `src/features/learner/options.ts`. Change both.

## Sessions

- Web: in the browser's localStorage, Supabase's standard for browser apps.
- Android and iOS: in the Keystore or Keychain through `expo-secure-store`.
- Supabase renews the session automatically. Signing out applies to the current device.
- Email links use PKCE, so a stolen link code is useless without the secret from the device that requested it.

## Pages

| Path                                                | Open to                            |
| --------------------------------------------------- | ---------------------------------- |
| `/anmelden`, `/registrieren`, `/passwort-vergessen` | Guests                             |
| `/onboarding`                                       | Signed in, onboarding not finished |
| `/bestaetigen`, `/passwort-neu`                     | Everyone; opened by email links    |
| All others                                          | Signed in, onboarding finished     |

The rules are in `src/features/auth/access.ts` and `src/app/_layout.tsx`. They decide what the app shows. What protects the data is Row Level Security. API routes added later must check the session on the server as well.
