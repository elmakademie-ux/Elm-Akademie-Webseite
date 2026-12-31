import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

import { getSupabase } from '@/lib/supabase';

import { createFakeSupabase } from '../../jest/fake-supabase';

jest.mock('@/lib/supabase', () => ({ getSupabase: jest.fn() }));

const EMAIL = 'maryam@example.com';
const learner = {
  profile: { current_level: 'A2', target_level: 'B1', onboarding_completed_at: '2026-12-28' },
  preferences: { learning_goals: ['dtz'] },
};

const chatAnswer = {
  conversationId: '00000000-0000-4000-8000-000000000001',
  level: 'A2',
  saved: true,
  reply: 'Sehr gut! Was hast du heute gemacht?',
  corrections: [
    {
      original: 'ich habe der Hund',
      corrected: 'ich habe den Hund',
      explanation: 'Nach „haben“ steht der Akkusativ.',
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

let fetchMock: jest.Mock;
let fake: ReturnType<typeof createFakeSupabase>;

beforeAll(() => {
  process.env.EXPO_PUBLIC_API_URL = 'https://app.test';
});

beforeEach(() => {
  fake = createFakeSupabase();
  fake.addAccount(EMAIL, 'sicheres-wort', learner as never);
  fake.setSession(EMAIL);
  jest.spyOn(fake.auth, 'getSession').mockResolvedValue({
    data: { session: { access_token: 'learner-token' } },
    error: null,
  } as never);
  jest.mocked(getSupabase).mockReturnValue(fake.client);
  fetchMock = jest.fn(async () => Response.json(chatAnswer));
  globalThis.fetch = fetchMock;
});
afterEach(() => jest.restoreAllMocks());

const open = async () => {
  await renderRouter('./src/app', { initialUrl: '/ai-lehrer' });
  return screen.findByLabelText('Deine Nachricht');
};
const typeAndSend = async (text: string) => {
  await fireEvent.changeText(await screen.findByLabelText('Deine Nachricht'), text);
  await fireEvent.press(await screen.findByRole('button', { name: 'Senden' }));
};
const lastRequest = () => {
  const [url, init] = fetchMock.mock.calls.at(-1)!;
  return {
    url: String(url),
    init: init as RequestInit,
    body: JSON.parse(String((init as RequestInit).body)),
  };
};

describe('teacher chat', () => {
  it('starts at the learner’s profile level', async () => {
    await open();
    expect(await screen.findByRole('radio', { name: /^Dein Niveau A2/ })).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: /^Dein Niveau A2/ })).toBeChecked();
  });

  it('sends the message with the token and level, then shows reply and feedback', async () => {
    await open();
    await typeAndSend('ich habe der Hund');

    expect(await screen.findByText('Sehr gut! Was hast du heute gemacht?')).toBeOnTheScreen();
    expect(screen.getByText(/ich habe den Hund/)).toBeOnTheScreen();
    expect(screen.getByText('Ich sehe den Mann.', { exact: false })).toBeOnTheScreen();
    expect(screen.getByText('Artikel')).toBeOnTheScreen();

    const { url, init, body } = lastRequest();
    expect(url).toBe('https://app.test/api/ai/chat');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer learner-token');
    expect(body).toEqual({ message: 'ich habe der Hund', level: 'A2' });
  });

  it('shows exercise solutions only when asked', async () => {
    await open();
    await typeAndSend('Hallo');
    await screen.findByText('Setze den Artikel ein.');
    expect(screen.queryByText('→ einen')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Lösungen zeigen' }));
    expect(await screen.findByText('→ einen')).toBeOnTheScreen();
  });

  it('keeps the conversation going with the saved ID and the chosen level', async () => {
    await open();
    await typeAndSend('Hallo');
    await screen.findByText('Sehr gut! Was hast du heute gemacht?');
    await fireEvent.press(await screen.findByRole('radio', { name: /^Dein Niveau B2/ }));
    await typeAndSend('Und du?');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(lastRequest().body).toEqual({
      message: 'Und du?',
      level: 'B2',
      conversationId: chatAnswer.conversationId,
    });
  });

  it('ignores empty messages', async () => {
    await open();
    await typeAndSend('   ');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [429, /Zu viele Anfragen/],
    [502, /nicht erreichbar/],
    [503, /nicht eingerichtet/],
    [401, /melde dich an/],
  ])('shows a clear message for status %i and keeps the text', async (status, message) => {
    fetchMock.mockResolvedValue(Response.json({ error: { message: 'x' } }, { status }));
    await open();
    await typeAndSend('Wichtiger Text');
    expect(await screen.findByText(message)).toBeOnTheScreen();
    expect(screen.getByLabelText('Deine Nachricht').props.value).toBe('Wichtiger Text');
    expect(screen.queryByText('Wichtiger Text', { exact: true })).toBeNull(); // not shown as sent
  });

  it('shows a message when the network is down', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    await open();
    await typeAndSend('Hallo');
    expect(await screen.findByText(/Keine Verbindung/)).toBeOnTheScreen();
  });

  it('tells the learner when a reply could not be saved', async () => {
    fetchMock.mockResolvedValue(Response.json({ ...chatAnswer, saved: false }));
    await open();
    await typeAndSend('Hallo');
    expect(await screen.findByText(/nicht in deinem Verlauf gespeichert/)).toBeOnTheScreen();
  });

  it('starts a new conversation without the old ID', async () => {
    await open();
    await typeAndSend('Hallo');
    await screen.findByText('Sehr gut! Was hast du heute gemacht?');
    await fireEvent.press(await screen.findByRole('button', { name: 'Neues Gespräch' }));
    await typeAndSend('Neu');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(lastRequest().body.conversationId).toBeUndefined();
  });
});

describe('writing assistant', () => {
  const writing = {
    level: 'A2',
    saved: true,
    correctedText: 'Ich bin gestern ins Kino gegangen.',
    estimatedLevel: 'A2',
    mistakes: [
      {
        original: 'bin gegangen ins Kino',
        corrected: 'bin ins Kino gegangen',
        explanation: 'Das Partizip steht am Ende.',
        category: 'word_order',
      },
    ],
    vocabulary: [{ word: 'schön', suggestion: 'toll', note: 'lebendiger' }],
    feedback: 'Gut verständlich.',
    strengths: 'Klare Sätze.',
  };

  it('shows the corrected text, the mistakes and vocabulary tips', async () => {
    fetchMock.mockResolvedValue(Response.json(writing));
    await open();
    await fireEvent.press(await screen.findByRole('radio', { name: 'Schreiben' }));
    await fireEvent.changeText(
      await screen.findByLabelText('Dein Text'),
      'Ich bin gegangen ins Kino.',
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Text prüfen' }));

    expect(await screen.findByText('Ich bin gestern ins Kino gegangen.')).toBeOnTheScreen();
    expect(screen.getByText('Satzstellung')).toBeOnTheScreen();
    expect(screen.getByText('Das Partizip steht am Ende.')).toBeOnTheScreen();
    expect(screen.getByText('schön → toll (lebendiger)')).toBeOnTheScreen();
    expect(lastRequest().url).toBe('https://app.test/api/ai/writing');
    expect(lastRequest().body).toEqual({ text: 'Ich bin gegangen ins Kino.', level: 'A2' });
  });

  it('shows an error when the check fails', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: { message: 'x' } }, { status: 502 }));
    await open();
    await fireEvent.press(await screen.findByRole('radio', { name: 'Schreiben' }));
    await fireEvent.changeText(await screen.findByLabelText('Dein Text'), 'Hallo');
    await fireEvent.press(screen.getByRole('button', { name: 'Text prüfen' }));
    expect(await screen.findByText(/nicht erreichbar/)).toBeOnTheScreen();
  });
});

describe('speaking practice', () => {
  it('lists every scenario and the speed settings', async () => {
    await open();
    await fireEvent.press(await screen.findByRole('radio', { name: 'Sprechen' }));
    for (const name of [
      'Im Supermarkt',
      'Beim Arzt',
      'Bei der Arbeit',
      'In der Schule',
      'Bei der Ausländerbehörde',
      'DTZ Sprechen (Übung)',
    ]) {
      expect(await screen.findByRole('radio', { name })).toBeOnTheScreen();
    }
    for (const name of ['Langsam', 'Normal', 'Schnell']) {
      expect(screen.getByRole('radio', { name })).toBeOnTheScreen();
    }
  });

  it('says honestly that the phone app has no live voice yet and does not offer to start', async () => {
    await open();
    await fireEvent.press(await screen.findByRole('radio', { name: 'Sprechen' }));
    expect(await screen.findByText(/In der App für Android und iOS/)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Gespräch starten' })).toBeDisabled();
    expect(screen.getByText(/Video-Avatar: in Planung/)).toBeOnTheScreen();
    expect(screen.getByText(/nur Stimme, kein Video/)).toBeOnTheScreen();
    await fireEvent.press(await screen.findByRole('radio', { name: 'DTZ Sprechen (Übung)' }));
    expect(await screen.findByText(/Keine offizielle Bewertung/)).toBeOnTheScreen();
  });

  it('the chat’s microphone button leads to the speaking practice', async () => {
    await open();
    await fireEvent.press(await screen.findByRole('button', { name: 'Sprechen' }));
    expect(await screen.findByText('Spracheinstellungen')).toBeOnTheScreen();
  });
});

describe('access', () => {
  it('asks guests to sign in instead of showing the teacher', async () => {
    fake.setSession(null);
    await renderRouter('./src/app', { initialUrl: '/ai-lehrer' });
    expect(await screen.findByRole('heading', { name: 'Willkommen zurück' })).toBeOnTheScreen();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
