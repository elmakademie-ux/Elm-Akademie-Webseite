import { parseSupabaseConfig } from '@/lib/supabase-config';

const url = 'https://example.supabase.co';
const jwt = (role: string) => `header.${btoa(JSON.stringify({ role }))}.signature`;

test('is null when nothing is configured', () => {
  expect(parseSupabaseConfig(undefined, '')).toBeNull();
});

test.each(['sb_publishable_example', jwt('anon')])('accepts the public key %s', (key) => {
  expect(parseSupabaseConfig(url, key)).toEqual({ url, publishableKey: key });
});

test('rejects half a configuration and invalid URLs', () => {
  expect(() => parseSupabaseConfig(url, undefined)).toThrow('Set both');
  expect(() => parseSupabaseConfig('example', 'key')).toThrow('http(s) URL');
});

test.each(['sb_secret_example', jwt('service_role')])('rejects the secret key %s', (key) => {
  expect(() => parseSupabaseConfig(url, key)).toThrow('secret key');
});
