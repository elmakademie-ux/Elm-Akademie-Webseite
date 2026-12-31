import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { fetchLearner, type Learner } from '@/features/learner/learner-api';
import { useHydrated } from '@/hooks/use-hydrated';
import { getSupabase } from '@/lib/supabase';

import { signOut as signOutOfSupabase } from './auth-api';

export type AuthState =
  | { status: 'loading' }
  /** The Supabase settings are missing or wrong. */
  | { status: 'unconfigured' }
  | { status: 'guest' }
  | { status: 'member'; learner: Learner }
  /** Signed in, but the profile could not be loaded. */
  | { status: 'error' };

type AuthContextValue = AuthState & {
  /** Loads the profile again, e.g. after saving it. */
  reload: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // The server has no session, so it and the first web render show "loading".
  const supabase = useHydrated() ? getSupabase() : undefined;
  const [state, setState] = useState<AuthState>({ status: 'loading' });
  const userId = useRef<string | null>(null);

  const reload = useCallback(async () => {
    const id = userId.current;
    if (!supabase || !id) return;
    let next: AuthState;
    try {
      next = { status: 'member', learner: await fetchLearner(supabase, id) };
    } catch (error) {
      console.warn('The profile could not be loaded', error);
      next = { status: 'error' };
    }
    // Ignore the answer if the learner has signed out or changed in the meantime.
    if (userId.current === id) setState(next);
  }, [supabase]);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextId = session?.user.id ?? null;
      if (nextId !== null && nextId === userId.current) return;
      userId.current = nextId;
      if (nextId === null) {
        setState({ status: 'guest' });
      } else {
        // The state changes once the profile is there, so no page appears too early.
        // Supabase calls made directly in this callback would block each other.
        setTimeout(reload, 0);
      }
    });
    return () => data.subscription.unsubscribe();
  }, [supabase, reload]);

  const signOut = useCallback(async () => {
    if (supabase) await signOutOfSupabase(supabase);
  }, [supabase]);

  const value = useMemo<AuthContextValue>(
    () => ({ ...(supabase === null ? { status: 'unconfigured' } : state), reload, signOut }),
    [supabase, state, reload, signOut],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const value = use(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}

/** The signed-in learner, or `null` in the preview without Supabase. */
export function useLearner(): Learner | null {
  const auth = useAuth();
  return auth.status === 'member' ? auth.learner : null;
}
