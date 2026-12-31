import { getAccess } from '@/features/auth/access';
import { errorMessage } from '@/features/auth/auth-errors';
import { verifyEmailLink } from '@/features/auth/email-link';
import { validateEmail, validateName, validateNewPassword } from '@/features/auth/validation';
import { describePath, describeSchedule } from '@/features/learner/choices';
import { isTargetAllowed } from '@/features/learner/options';
import { t } from '@/i18n';

import { createFakeSupabase } from '../../jest/fake-supabase';

test.each(['a@b.de', ' name@beispiel.de '])('accepts the address %p', (email) => {
  expect(validateEmail(email)).toBeUndefined();
});

test.each(['', 'a', 'a@b', 'a b@c.de'])('rejects the address %p', (email) => {
  expect(validateEmail(email)).toBeDefined();
});

test('checks names and new passwords', () => {
  expect(validateName('مریم')).toBeUndefined();
  expect(validateName('   ')).toBe(t.validation.nameRequired);
  expect(validateName('x'.repeat(101))).toBe(t.validation.nameLength);
  expect(validateNewPassword('1234567')).toBe(t.validation.passwordTooShort);
  expect(validateNewPassword('12345678')).toBeUndefined();
});

describe('access without Supabase settings', () => {
  test('is a preview in development and closed when published', () => {
    expect(getAccess({ status: 'unconfigured' }, true)).toBe('app');
    expect(getAccess({ status: 'unconfigured' }, false)).toBe('guest');
  });
});

describe('error messages', () => {
  test('are German and hide technical details', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    expect(errorMessage({ code: 'invalid_credentials' })).toBe(t.authErrors.invalidCredentials);
    expect(errorMessage(new TypeError('Failed to fetch'))).toBe(t.authErrors.network);
    expect(errorMessage(new Error('relation does not exist'))).toBe(t.authErrors.unknown);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe('levels', () => {
  test('a target can be the current level or above', () => {
    expect(isTargetAllowed('A1', 'unknown')).toBe(true);
    expect(isTargetAllowed('B1', 'B1')).toBe(true);
    expect(isTargetAllowed('A2', 'B1')).toBe(false);
  });

  test('are described in words', () => {
    expect(describePath({ currentLevel: 'A1', targetLevel: 'B2' })).toBe('Von A1 bis B2');
    expect(describePath({ currentLevel: 'unknown', targetLevel: 'A2' })).toBe('Bis A2');
    expect(describePath({ currentLevel: 'B1', targetLevel: 'B1' })).toBe('B1 festigen');
    expect(describeSchedule({ studyDays: [], minutesPerDay: null })).toBeNull();
    expect(describeSchedule({ studyDays: [1, 5], minutesPerDay: null })).toBe('Mo, Fr');
  });
});

describe('email links', () => {
  const setUp = () => createFakeSupabase();

  test('with a token hash sign the learner in', async () => {
    const { client, auth } = setUp();
    auth.verifyOtp.mockResolvedValueOnce({ error: null });
    expect(await verifyEmailLink(client, { token_hash: 'abc', type: 'recovery' })).toBe('signedIn');
    expect(auth.verifyOtp).toHaveBeenCalledWith({ token_hash: 'abc', type: 'recovery' });
  });

  test('that were used or are too old are reported as expired', async () => {
    const { client } = setUp();
    expect(await verifyEmailLink(client, { token_hash: 'abc', type: 'email' })).toBe('expired');
    expect(await verifyEmailLink(client, { error_code: 'otp_expired' })).toBe('expired');
  });

  test('opened in another browser are recognised', async () => {
    const { client, auth } = setUp();
    auth.exchangeCodeForSession.mockResolvedValueOnce({
      error: { code: 'pkce_code_verifier_not_found' },
    });
    expect(await verifyEmailLink(client, { code: 'abc' })).toBe('otherDevice');
  });

  test('without any content fail', async () => {
    const { client, auth } = setUp();
    expect(await verifyEmailLink(client, {})).toBe('failed');
    expect(await verifyEmailLink(client, { token_hash: 'abc', type: 'invented' })).toBe('failed');
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });
});
