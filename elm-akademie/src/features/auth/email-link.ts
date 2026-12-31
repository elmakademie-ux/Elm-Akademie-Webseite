import type { EmailOtpType } from '@supabase/supabase-js';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { getSupabase, type AppSupabaseClient } from '@/lib/supabase';

import { errorCode } from './auth-errors';

export type EmailLinkResult =
  /** The link was valid and the learner is signed in. */
  | 'signedIn'
  /** The link was valid, but was opened in another browser or on another device. */
  | 'otherDevice'
  | 'expired'
  | 'failed';

type LinkParams = Record<string, string | string[] | undefined>;

const otpTypes: readonly string[] = ['email', 'signup', 'recovery', 'email_change'];

/**
 * Checks the link of a confirmation or reset email. It can hold
 * - `token_hash` and `type`: from the templates in `supabase/templates`. Works on any device.
 * - `code`: from Supabase's default templates. Only works where the email was requested.
 * - `error_code`: when Supabase has already rejected the link.
 */
export async function verifyEmailLink(
  supabase: AppSupabaseClient,
  params: LinkParams,
): Promise<EmailLinkResult> {
  const { token_hash: tokenHash, type, code, error_code: linkError } = params;

  if (linkError) return linkError === 'otp_expired' ? 'expired' : 'failed';

  if (typeof tokenHash === 'string' && typeof type === 'string' && otpTypes.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as EmailOtpType,
    });
    if (!error) return 'signedIn';
    // After a page reload the link is used up, but the session is there.
    if (await hasSession(supabase)) return 'signedIn';
    return errorCode(error) === 'otp_expired' ? 'expired' : 'failed';
  }

  if (typeof code === 'string') {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return 'signedIn';
    if (await hasSession(supabase)) return 'signedIn';
    return errorCode(error) === 'pkce_code_verifier_not_found' ? 'otherDevice' : 'failed';
  }

  return (await hasSession(supabase)) ? 'signedIn' : 'failed';
}

async function hasSession(supabase: AppSupabaseClient): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  return data.session !== null;
}

/** Supabase puts some errors behind the `#`, which browsers do not send to the router. */
function readFragment(params: LinkParams): LinkParams {
  const fragment = Platform.OS === 'web' ? window.location.hash.slice(1) : params['#'];
  return typeof fragment === 'string' ? Object.fromEntries(new URLSearchParams(fragment)) : {};
}

// A link works only once, so each one is checked once, even if the page renders again.
const checks = new Map<string, Promise<EmailLinkResult>>();

/** The result for the link that opened this page, or `null` while it is being checked. */
export function useEmailLink(): EmailLinkResult | null {
  const params = useLocalSearchParams();
  const key = JSON.stringify(params);
  const [result, setResult] = useState<EmailLinkResult | null>(null);

  useEffect(() => {
    let active = true;
    let check = checks.get(key);
    if (!check) {
      const supabase = getSupabase();
      const routeParams: LinkParams = JSON.parse(key);
      check = supabase
        ? verifyEmailLink(supabase, { ...readFragment(routeParams), ...routeParams }).catch(
            () => 'failed' as const,
          )
        : Promise.resolve('failed');
      checks.set(key, check);
    }
    check.then((value) => active && setResult(value));
    return () => {
      active = false;
    };
  }, [key]);

  return result;
}
