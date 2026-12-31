import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import type { Database } from './database.types';
import { installCrypto } from './install-crypto';
import { sessionStorage } from './session-storage';
import { parseSupabaseConfig, type SupabaseConfig } from './supabase-config';

export type AppSupabaseClient = SupabaseClient<Database>;

let client: AppSupabaseClient | null | undefined;

/**
 * The shared Supabase client, or `null` when the settings are missing or wrong.
 * Call it in the browser or app only: on the server, one shared client would
 * mix the sessions of different users.
 */
export function getSupabase(): AppSupabaseClient | null {
  if (client === undefined) {
    const config = readConfig();
    client = config ? createAppClient(config) : null;
  }
  return client;
}

function readConfig(): SupabaseConfig | null {
  try {
    // Expo replaces these at build time, so they must be written out in full.
    return parseSupabaseConfig(
      process.env.EXPO_PUBLIC_SUPABASE_URL,
      process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    );
  } catch (error) {
    console.error(error);
    return null;
  }
}

function createAppClient({ url, publishableKey }: SupabaseConfig): AppSupabaseClient {
  installCrypto();

  const supabase = createClient<Database>(url, publishableKey, {
    auth: {
      storage: sessionStorage,
      flowType: 'pkce',
      // Email links are handled by the pages they open, on all platforms alike.
      detectSessionInUrl: false,
    },
  });

  if (Platform.OS !== 'web') {
    // Timers stop in the background, so the session is refreshed on return.
    AppState.addEventListener('change', (state) => {
      if (state === 'active') supabase.auth.startAutoRefresh();
      else supabase.auth.stopAutoRefresh();
    });
  }
  return supabase;
}
