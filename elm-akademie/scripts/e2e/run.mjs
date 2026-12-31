// End-to-end check of the AI teacher in a real browser, against the local fakes.
//
//   node scripts/e2e/fake-backends.mjs &
//   EXPO_PUBLIC_SUPABASE_URL=http://localhost:4102 EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_fake \
//   OPENAI_API_KEY=sk-fake-permanent-key-do-not-leak OPENAI_BASE_URL=http://localhost:4101/v1 \
//   npx expo start --web --port 8099 &
//   NODE_PATH=$(npm root -g) node scripts/e2e/run.mjs     (needs Playwright)
import assert from 'node:assert/strict';

import { createRequire } from 'node:module';

// Playwright is not a dependency of the app; use a global install.
const { chromium } = createRequire(import.meta.url)('playwright');

const APP = 'http://localhost:8099';
const FAKE = 'http://localhost:4102';
const KEY = 'sk-fake-permanent-key-do-not-leak';
const results = [];
const step = async (name, fn) => {
  try {
    await fn();
    results.push(['PASS', name]);
  } catch (error) {
    results.push(['FAIL', name, String(error.message).split('\n')[0]]);
  }
};

const state = () => fetch(`${FAKE}/_state`).then((r) => r.json());
const browser = await chromium.launch({
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'], // a fake microphone that is allowed
});

async function signedInPage(context) {
  const page = await context.newPage();
  const bodies = [];
  page.on('response', async (r) => {
    if (r.url().includes('/api/ai/')) bodies.push(await r.text().catch(() => ''));
  });
  await page.goto(`${APP}/anmelden`);
  await page.getByLabel('E-Mail').fill('maryam@example.com');
  await page.getByLabel('Passwort').first().fill('sicheres-wort');
  await page.getByRole('button', { name: 'Anmelden' }).click();
  await page.waitForURL((u) => !u.pathname.includes('anmelden'));
  await page.goto(`${APP}/ai-lehrer`);
  await page.getByLabel('Deine Nachricht').waitFor();
  return { page, bodies };
}

const context = await browser.newContext({ viewport: { width: 420, height: 900 } });
const { page, bodies } = await signedInPage(context);

await step('signed-in learner sees the teacher at the profile level (A2)', async () => {
  assert.equal(
    await page.getByRole('radio', { name: /^Dein Niveau A2/ }).getAttribute('aria-checked'),
    'true',
  );
});

await step('chat: message goes through the server, reply and correction appear', async () => {
  await page.getByLabel('Deine Nachricht').fill('ich habe der Hund');
  await page.getByRole('button', { name: 'Senden' }).click();
  await page.getByText('Sehr gut! Was hast du heute gemacht?').waitFor({ timeout: 10000 });
  await page.getByText('Besser: ich habe den Hund').waitFor();
  await page.screenshot({ path: '/tmp/e2e-chat.png' });
});

await step(
  'chat: conversation, messages and repeated mistake are saved for the learner',
  async () => {
    const s = await state();
    assert.equal(s.tables.ai_conversations.length, 1);
    assert.equal(s.tables.ai_messages.length, 2);
    assert.equal(s.tables.grammar_mistakes[0].category, 'article');
    assert.equal(s.tables.grammar_mistakes[0].occurrences, 1);
  },
);

await step(
  'chat: second message continues the same conversation; mistake counted twice',
  async () => {
    await page.getByLabel('Deine Nachricht').fill('Und du?');
    await page.getByRole('button', { name: 'Senden' }).click();
    await page.waitForFunction(
      () => document.body.innerText.split('Sehr gut! Was hast du heute gemacht?').length > 2,
      null,
      { timeout: 10000 },
    );
    const s = await state();
    assert.equal(s.tables.ai_conversations.length, 1);
    assert.equal(s.tables.ai_messages.length, 4);
    assert.equal(s.tables.grammar_mistakes[0].occurrences, 2);
  },
);

await step(
  'OpenAI got the permanent key and a hashed user id, the browser never saw the key',
  async () => {
    const s = await state();
    const calls = s.openaiLog.filter((c) => c.url === '/v1/chat/completions');
    assert.ok(calls.length >= 2);
    assert.ok(calls.every((c) => c.authorization === `Bearer ${KEY}`));
    assert.ok(calls.every((c) => /^[0-9a-f]{64}$/.test(c.safety ?? '') || c.safety === undefined));
    assert.ok(bodies.every((b) => !b.includes(KEY)));
    const html = await page.content();
    assert.ok(!html.includes(KEY));
  },
);

await step('writing assistant: corrected text, mistakes and tips are shown and saved', async () => {
  await page.getByRole('radio', { name: 'Schreiben' }).click();
  await page
    .getByLabel('Dein Text')
    .fill('Sehr geehrte Damen und Herren, ich möchte absagen mein Termin.');
  await page.getByRole('button', { name: 'Text prüfen' }).click();
  await page
    .getByText('Sehr geehrte Damen und Herren, ich möchte meinen Termin absagen.')
    .first()
    .waitFor({ timeout: 10000 });
  await page.getByText('Das trennbare Verb steht am Ende.').waitFor();
  await page.getByText('Termin → Arzttermin (genauer)').waitFor();
  await page.screenshot({ path: '/tmp/e2e-writing.png', fullPage: true });
  const s = await state();
  assert.equal(s.tables.writing_submissions.length, 1);
  assert.equal(s.tables.completed_exercises[0].kind, 'writing');
});

await step(
  'history: shows mistakes and the conversation; a conversation can be opened',
  async () => {
    await page.getByRole('radio', { name: 'Verlauf' }).click();
    await page.getByText('Wiederkehrende Fehler').waitFor();
    await page.getByText('Artikel').first().waitFor();
    await page.getByText('1 Übungen abgeschlossen · 1 Texte geprüft').waitFor();
    await page.screenshot({ path: '/tmp/e2e-history.png', fullPage: true });
    await page.getByRole('button', { name: 'Öffnen' }).first().click();
    await page.getByText('Gespräch aus deinem Verlauf').waitFor();
    await page.getByText('ich habe der Hund').first().waitFor();
  },
);

await step('speaking: scenarios, speed settings and the labelled avatar are shown', async () => {
  await page.getByRole('radio', { name: 'Sprechen' }).click();
  for (const name of [
    'Im Supermarkt',
    'Beim Arzt',
    'Bei der Arbeit',
    'In der Schule',
    'Bei der Ausländerbehörde',
    'DTZ Sprechen (Übung)',
    'Langsam',
    'Normal',
    'Schnell',
  ]) {
    await page.getByRole('radio', { name }).waitFor();
  }
  await page.getByText('Video-Avatar: in Planung, noch nicht verfügbar.').waitFor();
  await page.screenshot({ path: '/tmp/e2e-speaking.png', fullPage: true });
});

await step(
  'voice: with the microphone allowed, the short-lived key is requested and used (OpenAI call intercepted)',
  async () => {
    await context.grantPermissions(['microphone'], { origin: APP });
    let callAuth = null;
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
    await page.route('https://api.openai.com/v1/realtime/calls', async (route) => {
      if (route.request().method() === 'OPTIONS')
        return route.fulfill({ status: 204, headers: cors });
      callAuth = route.request().headers().authorization;
      await route.fulfill({ status: 401, headers: cors, body: 'rejected by test' });
    });
    await page.getByRole('radio', { name: 'Beim Arzt' }).click();
    await page.getByRole('radio', { name: 'Langsam' }).click();
    await page.getByRole('button', { name: 'Gespräch starten' }).click();
    await page
      .getByText(/Die Sprachsitzung konnte nicht gestartet werden/)
      .waitFor({ timeout: 10000 });
    assert.equal(callAuth, 'Bearer ek_fake_short_lived');
    const s = await state();
    const secretCall = s.openaiLog.find((c) => c.url === '/v1/realtime/client_secrets');
    assert.ok(secretCall);
    const session = JSON.parse(secretCall.body).session;
    assert.equal(session.type, 'realtime');
    assert.match(session.instructions, /Arzt/);
    assert.match(session.instructions, /langsam/);
    assert.ok(
      s.tables.ai_conversations.some((c) => c.mode === 'speaking' && c.scenario === 'doctor'),
    );
    // The start button is available again, the microphone was released.
    await page.getByRole('button', { name: 'Gespräch starten' }).waitFor();
  },
);

await step('voice: no token request is made when the microphone is blocked', async () => {
  const blocked = await browser.newContext({
    viewport: { width: 420, height: 900 },
    permissions: [],
  });
  await blocked.addInitScript(() => {
    // A browser where the learner clicked "Block": getUserMedia rejects like Chrome does.
    navigator.mediaDevices.getUserMedia = () =>
      Promise.reject(Object.assign(new Error('Permission denied'), { name: 'NotAllowedError' }));
  });
  const { page: p } = await signedInPage(blocked);
  const before = (await state()).openaiLog.filter(
    (c) => c.url === '/v1/realtime/client_secrets',
  ).length;
  await p.getByRole('radio', { name: 'Sprechen' }).click();
  await p.getByRole('button', { name: 'Gespräch starten' }).click();
  await p.getByText(/Das Mikrofon ist blockiert/).waitFor({ timeout: 10000 });
  const after = (await state()).openaiLog.filter(
    (c) => c.url === '/v1/realtime/client_secrets',
  ).length;
  assert.equal(after, before);
  await p.screenshot({ path: '/tmp/e2e-mic-denied.png', fullPage: true });
  await blocked.close();
});

await step('authorization: another account’s token or no token gets nothing', async () => {
  const none = await fetch(`${APP}/api/ai/chat`, {
    method: 'POST',
    body: JSON.stringify({ message: 'x' }),
  });
  assert.equal(none.status, 401);
  const wrong = await fetch(`${APP}/api/ai/writing`, {
    method: 'POST',
    headers: { Authorization: 'Bearer tok-eve@example.com' },
    body: JSON.stringify({ text: 'x' }),
  });
  assert.equal(wrong.status, 401);
  const tokenRoute = await fetch(`${APP}/api/ai/realtime-token`, {
    method: 'POST',
    body: JSON.stringify({ mode: 'voice' }),
  });
  assert.equal(tokenRoute.status, 401);
});

await step('signed out: the teacher is not reachable', async () => {
  const fresh = await browser.newContext();
  const p = await fresh.newPage();
  await p.goto(`${APP}/ai-lehrer`);
  await p.getByRole('heading', { name: 'Willkommen zurück' }).waitFor({ timeout: 10000 });
  await fresh.close();
});

await browser.close();
for (const [status, name, detail] of results) console.log(status, name, detail ?? '');
process.exit(results.some((r) => r[0] === 'FAIL') ? 1 : 0);
