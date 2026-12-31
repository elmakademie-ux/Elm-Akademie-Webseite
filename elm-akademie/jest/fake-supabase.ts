import type { Session } from '@supabase/supabase-js';

import type { AppSupabaseClient } from '@/lib/supabase';

type Account = { password: string; confirmed: boolean; profile: Row; preferences: Row };
type Row = Record<string, unknown>;
type Listener = (event: string, session: Session | null) => void;

const failure = (code: string) => ({ data: { session: null }, error: { code, message: code } });

/**
 * An in-memory client with the calls the app makes, for tests only. It checks
 * the app's behaviour, not Supabase's; docs/SUPABASE.md covers the real thing.
 */
export function createFakeSupabase() {
  const accounts = new Map<string, Account>();
  const listeners = new Set<Listener>();
  let session: Session | null = null;
  let offline = false;

  const calls = { signUp: jest.fn(), rpc: jest.fn(), signOut: jest.fn(), reset: jest.fn() };

  function setSession(email: string | null) {
    session = email === null ? null : ({ user: { id: email, email } } as Session);
    listeners.forEach((listener) => listener(session ? 'SIGNED_IN' : 'SIGNED_OUT', session));
  }

  function addAccount(email: string, password: string, options: Partial<Account> = {}) {
    accounts.set(email, {
      password,
      confirmed: true,
      ...options,
      profile: {
        id: email,
        email,
        full_name: 'Maryam Karimi',
        current_level: null,
        target_level: null,
        onboarding_completed_at: null,
        created_at: '2026-12-28T10:00:00Z',
        ...options.profile,
      },
      preferences: {
        learning_goals: [],
        study_days: [],
        minutes_per_day: null,
        ...options.preferences,
      },
    });
  }

  const client = {
    auth: {
      onAuthStateChange(listener: Listener) {
        listeners.add(listener);
        void Promise.resolve().then(() => listener('INITIAL_SESSION', session));
        return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } };
      },
      getSession: async () => ({ data: { session }, error: null }),
      async signInWithPassword({ email, password }: { email: string; password: string }) {
        const account = accounts.get(email);
        if (account?.password !== password) return failure('invalid_credentials');
        if (!account.confirmed) return failure('email_not_confirmed');
        setSession(email);
        return { data: { session }, error: null };
      },
      async signUp(input: unknown) {
        calls.signUp(input);
        return { data: { session: null }, error: null };
      },
      async signOut(options: unknown) {
        calls.signOut(options);
        setSession(null);
        return { error: null };
      },
      async resetPasswordForEmail(email: string, options: unknown) {
        calls.reset(email, options);
        return { data: {}, error: null };
      },
      verifyOtp: jest.fn(async (): Promise<unknown> => failure('otp_expired')),
      exchangeCodeForSession: jest.fn(async (): Promise<unknown> => failure('unknown')),
    },
    from: (table: 'profiles' | 'learner_preferences') => ({
      select: () => ({
        eq: (_column: string, id: string) => ({
          async single() {
            const account = accounts.get(id);
            if (offline || !account) return { data: null, error: new Error('Failed to fetch') };
            const row = table === 'profiles' ? account.profile : account.preferences;
            return { data: row, error: null };
          },
        }),
      }),
    }),
    async rpc(name: string, args: Row) {
      calls.rpc(name, args);
      if (offline) return { error: new Error('Failed to fetch') };
      const account = session && accounts.get(session.user.id);
      if (!account) return { error: { code: '28000', message: 'Not signed in' } };
      account.profile.current_level = args.p_current_level;
      account.profile.target_level = args.p_target_level;
      account.profile.onboarding_completed_at ??= '2026-12-28T10:05:00Z';
      account.preferences.learning_goals = args.p_learning_goals;
      if (name === 'update_learner') {
        account.profile.full_name = args.p_full_name;
        account.preferences.study_days = args.p_study_days;
        account.preferences.minutes_per_day = args.p_minutes_per_day;
      }
      return { error: null };
    },
  };

  return {
    client: client as unknown as AppSupabaseClient,
    auth: client.auth,
    calls,
    addAccount,
    setSession,
    setOffline: (value: boolean) => (offline = value),
  };
}
