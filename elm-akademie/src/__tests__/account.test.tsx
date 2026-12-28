import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

import { getSupabase } from '@/lib/supabase';

import { createFakeSupabase } from '../../jest/fake-supabase';

jest.mock('@/lib/supabase', () => ({ getSupabase: jest.fn() }));

const EMAIL = 'maryam@example.com';
const PASSWORD = 'sicheres-wort';
const completed = {
  profile: { current_level: 'A2', target_level: 'B1', onboarding_completed_at: '2026-12-28' },
  preferences: { learning_goals: ['dtz'] },
};

let fake: ReturnType<typeof createFakeSupabase>;

beforeEach(() => {
  fake = createFakeSupabase();
  jest.mocked(getSupabase).mockReturnValue(fake.client);
});

const open = (initialUrl = '/') => renderRouter('./src/app', { initialUrl });
const heading = (name: string | RegExp) => screen.findByRole('heading', { name });
const press = async (role: 'button' | 'link' | 'radio' | 'checkbox', name: string | RegExp) =>
  fireEvent.press(await screen.findByRole(role, { name }));
const type = async (label: string, text: string) =>
  fireEvent.changeText(await screen.findByLabelText(label), text);

describe('protected pages', () => {
  test.each(['/', '/lernen', '/lernen/grammatik', '/ai-lehrer', '/pruefungen', '/profil'])(
    '%s asks guests to sign in',
    async (url) => {
      await open(url);
      expect(await heading('Willkommen zurück')).toBeOnTheScreen();
      expect(screen).toHavePathname('/anmelden');
    },
  );

  test('learners without onboarding cannot skip it', async () => {
    fake.addAccount(EMAIL, PASSWORD);
    fake.setSession(EMAIL);
    await open('/lernen');
    expect(await heading(/Willkommen bei der ELM Akademie, Maryam Karimi/)).toBeOnTheScreen();
    expect(screen).toHavePathname('/onboarding');
  });

  test('signed-in learners do not see the sign-in page', async () => {
    fake.addAccount(EMAIL, PASSWORD, completed as never);
    fake.setSession(EMAIL);
    await open('/anmelden');
    expect(await heading('Willkommen, Maryam Karimi')).toBeOnTheScreen();
    expect(screen).toHavePathname('/');
  });
});

describe('signing in', () => {
  test('shows what is missing and sends nothing', async () => {
    await open();
    await press('button', 'Anmelden');
    expect(await screen.findByText('Gib deine E-Mail-Adresse ein.')).toBeOnTheScreen();
    expect(screen.getByText('Gib dein Passwort ein.')).toBeOnTheScreen();
  });

  test('rejects a wrong password', async () => {
    fake.addAccount(EMAIL, PASSWORD, completed as never);
    await open();
    await type('E-Mail', EMAIL);
    await type('Passwort', 'falsch');
    await press('button', 'Anmelden');
    expect(await screen.findByText('E-Mail oder Passwort ist falsch.')).toBeOnTheScreen();
    expect(screen).toHavePathname('/anmelden');
  });

  test('opens the dashboard and signs out again', async () => {
    fake.addAccount(EMAIL, PASSWORD, completed as never);
    await open();
    await type('E-Mail', ` ${EMAIL} `);
    await type('Passwort', PASSWORD);
    await press('button', 'Anmelden');
    expect(await heading('Willkommen, Maryam Karimi')).toBeOnTheScreen();
    expect(screen.getAllByText('Von A2 bis B1').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Keine Daten')).toHaveLength(4);

    await press('link', 'Profil');
    await press('button', 'Abmelden');
    expect(await heading('Willkommen zurück')).toBeOnTheScreen();
    expect(fake.calls.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  test('offers a new confirmation email when the address is not confirmed', async () => {
    fake.addAccount(EMAIL, PASSWORD, { confirmed: false });
    await open();
    await type('E-Mail', EMAIL);
    await type('Passwort', PASSWORD);
    await press('button', 'Anmelden');
    expect(await heading('Prüfe deine E-Mails')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'E-Mail noch einmal senden' })).toBeEnabled();
  });
});

describe('registration', () => {
  test('checks the input', async () => {
    await open('/registrieren');
    await type('Vor- und Nachname', 'M');
    await type('E-Mail', 'keine-adresse');
    await type('Passwort', 'kurz');
    await press('button', 'Konto erstellen');
    expect(await screen.findByText('Der Name muss 2 bis 100 Zeichen lang sein.')).toBeOnTheScreen();
    expect(screen.getByText(/Diese E-Mail-Adresse ist nicht gültig/)).toBeOnTheScreen();
    expect(screen.getByText(/muss mindestens 8 Zeichen lang sein/)).toBeOnTheScreen();
    expect(fake.calls.signUp).not.toHaveBeenCalled();
  });

  test('sends the data and asks to confirm the address', async () => {
    await open('/registrieren');
    await type('Vor- und Nachname', ' Maryam Karimi ');
    await type('E-Mail', EMAIL);
    await type('Passwort', PASSWORD);
    await press('button', 'Konto erstellen');
    expect(await heading('Prüfe deine E-Mails')).toBeOnTheScreen();
    expect(fake.calls.signUp).toHaveBeenCalledWith({
      email: EMAIL,
      password: PASSWORD,
      options: {
        data: { full_name: 'Maryam Karimi' },
        emailRedirectTo: expect.stringContaining('bestaetigen'),
      },
    });
  });
});

test('a password reset does not reveal whether the account exists', async () => {
  await open('/passwort-vergessen');
  await type('E-Mail', EMAIL);
  await press('button', 'Link senden');
  expect(await screen.findByText(/^Wenn es ein Konto mit/)).toBeOnTheScreen();
  expect(fake.calls.reset).toHaveBeenCalledWith(EMAIL, {
    redirectTo: expect.stringContaining('passwort-neu'),
  });
});

describe('onboarding', () => {
  beforeEach(() => {
    fake.addAccount(EMAIL, PASSWORD);
    fake.setSession(EMAIL);
  });

  async function answerAll() {
    await press('button', 'Los geht’s');
    await press('radio', /^A2/);
    await press('button', 'Weiter');
    await press('radio', /^B1/);
    await press('button', 'Weiter');
    await press('checkbox', /^DTZ-Prüfung/);
    await press('checkbox', /^Arbeit und Beruf/);
    await press('button', 'Weiter');
  }

  test('saves the answers and opens the personal dashboard', async () => {
    await open();
    await answerAll();
    expect(await heading('Stimmt alles?')).toBeOnTheScreen();
    await press('button', 'Speichern und starten');
    expect(await heading('Willkommen, Maryam Karimi')).toBeOnTheScreen();
    expect(fake.calls.rpc).toHaveBeenCalledTimes(1);
    expect(fake.calls.rpc).toHaveBeenCalledWith('complete_onboarding', {
      p_current_level: 'A2',
      p_target_level: 'B1',
      p_learning_goals: ['dtz', 'career'],
    });
  });

  test('needs an answer on every step', async () => {
    await open();
    await press('button', 'Los geht’s');
    await press('button', 'Weiter');
    expect(await screen.findByText('Wähle dein aktuelles Niveau.')).toBeOnTheScreen();
    await press('radio', /^A1/);
    expect(screen.queryByText('Wähle dein aktuelles Niveau.')).toBeNull();
  });

  test('does not offer a target below the current level', async () => {
    await open();
    await press('button', 'Los geht’s');
    await press('radio', /^B1/);
    await press('button', 'Weiter');
    expect(await screen.findByRole('radio', { name: /^A2/ })).toBeDisabled();
    expect(screen.getByRole('radio', { name: /^B2/ })).toBeEnabled();
  });

  test('keeps the answers when saving fails', async () => {
    await open();
    await answerAll();
    fake.setOffline(true);
    await press('button', 'Speichern und starten');
    expect(await screen.findByText(/Keine Verbindung/)).toBeOnTheScreen();
    fake.setOffline(false);
    await press('button', 'Speichern und starten');
    expect(await heading('Willkommen, Maryam Karimi')).toBeOnTheScreen();
  });
});

test('the profile can be changed', async () => {
  fake.addAccount(EMAIL, PASSWORD, completed as never);
  fake.setSession(EMAIL);
  await open('/profil/bearbeiten');
  await type('Vor- und Nachname', 'Maryam Ahmadi');
  await press('checkbox', 'Montag');
  await press('radio', '30 Minuten');
  await press('button', 'Speichern');
  await waitFor(() => expect(screen).toHavePathname('/profil'));
  expect(await screen.findByText('Maryam Ahmadi')).toBeOnTheScreen();
  expect(screen.getByText('Mo, je 30 Minuten')).toBeOnTheScreen();
});

test('a profile that cannot be loaded can be loaded again', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  fake.addAccount(EMAIL, PASSWORD, completed as never);
  fake.setSession(EMAIL);
  fake.setOffline(true);
  await open();
  expect(await heading('Dein Profil konnte nicht geladen werden')).toBeOnTheScreen();
  fake.setOffline(false);
  await press('button', 'Noch einmal versuchen');
  expect(await heading('Willkommen, Maryam Karimi')).toBeOnTheScreen();
});
