// Checks a Supabase project against what the app needs. Reads only the two
// public values from .env.local and changes nothing. Run: npm run check:supabase
import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';

if (existsSync('.env.local')) loadEnvFile('.env.local');

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  console.error('Fill in the two values in .env.local first. See docs/SUPABASE.md.');
  process.exit(1);
}

let failed = false;
function report(ok, text, help) {
  console.log(`${ok ? 'OK     ' : 'PROBLEM'} ${text}`);
  if (!ok) {
    failed = true;
    console.log(`        ${help}`);
  }
}

async function get(path, options = {}) {
  const response = await fetch(url + path, { ...options, headers: { apikey: key } });
  return { status: response.status, body: await response.json().catch(() => ({})) };
}

try {
  const settings = await get('/auth/v1/settings');
  report(settings.status === 200, 'Project and key', 'Check the URL and the publishable key.');

  if (settings.status === 200) {
    report(
      settings.body.external?.email === true,
      'Sign-in by email',
      'Turn on the Email provider.',
    );
    report(settings.body.disable_signup === false, 'New accounts', 'Allow new users to sign up.');
    report(
      settings.body.mailer_autoconfirm === false,
      'Email confirmation',
      'Turn on "Confirm email". Otherwise anyone can register with a stranger\'s address.',
    );

    for (const table of ['profiles', 'learner_preferences']) {
      const { status, body } = await get(`/rest/v1/${table}?select=*&limit=1`);
      const missing = status === 404;
      report(
        !missing && body.code === '42501',
        `Table ${table} exists and is closed to guests`,
        missing
          ? 'Run the migrations in supabase/migrations.'
          : `Unexpected answer ${status} ${body.code ?? ''}. Run the migrations again and check the grants.`,
      );
    }
  }
} catch (error) {
  report(false, 'Connection', `${url} cannot be reached: ${error.cause?.message ?? error.message}`);
}

console.log(
  failed ? '\nNot ready yet.' : '\nReady. Now go through the test list in docs/SUPABASE.md.',
);
process.exit(failed ? 1 : 0);
