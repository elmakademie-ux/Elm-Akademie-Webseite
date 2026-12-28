import { t } from '@/i18n';

/** Messages for the Supabase error codes a learner can run into. */
const messages: Record<string, string> = {
  invalid_credentials: t.authErrors.invalidCredentials,
  email_not_confirmed: t.authErrors.emailNotConfirmed,
  user_already_exists: t.authErrors.accountExists,
  email_exists: t.authErrors.accountExists,
  email_address_invalid: t.validation.emailInvalid,
  email_address_not_authorized: t.authErrors.emailNotSent,
  weak_password: t.authErrors.weakPassword,
  same_password: t.authErrors.samePassword,
  over_request_rate_limit: t.authErrors.tooManyAttempts,
  over_email_send_rate_limit: t.authErrors.tooManyEmails,
  signup_disabled: t.authErrors.signupDisabled,
  user_banned: t.authErrors.accountBlocked,
  session_expired: t.authErrors.sessionExpired,
  session_not_found: t.authErrors.sessionExpired,
  reauthentication_needed: t.authErrors.sessionExpired,
};

export function errorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('code' in error)) return undefined;
  return typeof error.code === 'string' ? error.code : undefined;
}

function isNetworkError(error: unknown): boolean {
  if (!(error instanceof Error) && (typeof error !== 'object' || error === null)) return false;
  const { name, message } = error as { name?: string; message?: string };
  return (
    name === 'AuthRetryableFetchError' ||
    /failed to fetch|network request failed|networkerror|load failed/i.test(message ?? '')
  );
}

/** A German message for an error from Supabase. Unknown errors are logged. */
export function errorMessage(error: unknown): string {
  const message = messages[errorCode(error) ?? ''];
  if (message) return message;
  if (isNetworkError(error)) return t.authErrors.network;
  console.warn('Unexpected Supabase error', error);
  return t.authErrors.unknown;
}
