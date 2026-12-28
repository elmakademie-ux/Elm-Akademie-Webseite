export type SupabaseConfig = { url: string; publishableKey: string };

/** True for keys that bypass row level security and must never reach a client. */
function isSecretKey(key: string): boolean {
  if (key.startsWith('sb_secret_')) return true;
  const payload = key.split('.')[1];
  if (!payload) return false;
  try {
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json).role === 'service_role';
  } catch {
    return false;
  }
}

/** Validates the public Supabase settings. Returns `null` when none are set. */
export function parseSupabaseConfig(url?: string, publishableKey?: string): SupabaseConfig | null {
  if (!url && !publishableKey) return null;
  if (!url || !publishableKey) {
    throw new Error(
      'Set both EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY, or neither.',
    );
  }
  if (!/^https?:\/\/\S+$/.test(url)) {
    throw new Error('EXPO_PUBLIC_SUPABASE_URL must be an http(s) URL.');
  }
  if (isSecretKey(publishableKey)) {
    throw new Error(
      'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY contains a secret key. Use the publishable key and rotate the secret one.',
    );
  }
  return { url, publishableKey };
}
