import * as SecureStore from 'expo-secure-store';

import { sessionStorage } from '@/lib/session-storage';

jest.mock('expo-secure-store', () => {
  const values = new Map<string, string>();
  return {
    AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 1,
    values,
    getItemAsync: jest.fn(async (key: string) => values.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => void values.set(key, value)),
    deleteItemAsync: jest.fn(async (key: string) => void values.delete(key)),
  };
});

const { values } = SecureStore as unknown as { values: Map<string, string> };
const storage = sessionStorage!;
const longSession = JSON.stringify({ name: 'مریم 🎓', token: 'x'.repeat(5000) });

beforeEach(() => values.clear());

test('keeps long sessions in parts below the iOS limit', async () => {
  await storage.setItem('session', longSession);
  expect(await storage.getItem('session')).toBe(longSession);
  expect(values.size).toBeGreaterThan(2);
  for (const [key, value] of values) {
    expect(key).toMatch(/^[\w.-]+$/);
    expect(new TextEncoder().encode(value).length).toBeLessThanOrEqual(2048);
  }
});

test('leaves nothing behind after replacing and removing a session', async () => {
  await storage.setItem('session', longSession);
  await storage.setItem('session', 'short');
  expect(await storage.getItem('session')).toBe('short');
  expect(values.size).toBe(2);
  await storage.removeItem('session');
  expect(await storage.getItem('session')).toBeNull();
  expect(values.size).toBe(0);
});

test('keeps the old session when saving a new one is interrupted', async () => {
  await storage.setItem('session', 'old');
  jest.mocked(SecureStore.setItemAsync).mockRejectedValueOnce(new Error('interrupted'));
  await expect(storage.setItem('session', 'new')).rejects.toThrow('interrupted');
  expect(await storage.getItem('session')).toBe('old');
});
