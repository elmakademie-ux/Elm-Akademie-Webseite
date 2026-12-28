import * as Linking from 'expo-linking';

import type { AppSupabaseClient } from '@/lib/supabase';

/** Where email links lead. All of these must be allowed in Supabase; see docs/SUPABASE.md. */
const confirmUrl = () => Linking.createURL('/bestaetigen');
const resetUrl = () => Linking.createURL('/passwort-neu');

type Credentials = { email: string; password: string };

export async function signIn(supabase: AppSupabaseClient, { email, password }: Credentials) {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw error;
}

/** Returns whether the learner still has to confirm the email address. */
export async function signUp(
  supabase: AppSupabaseClient,
  { fullName, email, password }: Credentials & { fullName: string },
): Promise<{ needsConfirmation: boolean }> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { full_name: fullName.trim() }, emailRedirectTo: confirmUrl() },
  });
  if (error) throw error;
  return { needsConfirmation: data.session === null };
}

export async function resendConfirmation(supabase: AppSupabaseClient, email: string) {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: email.trim(),
    options: { emailRedirectTo: confirmUrl() },
  });
  if (error) throw error;
}

export async function requestPasswordReset(supabase: AppSupabaseClient, email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: resetUrl(),
  });
  if (error) throw error;
}

export async function setNewPassword(supabase: AppSupabaseClient, password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

/** Signs out on this device only. Works offline too. */
export async function signOut(supabase: AppSupabaseClient) {
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) console.warn('The session could not be ended on the server', error);
}
