import type { AuthState } from './auth-provider';

export type Access = 'app' | 'onboarding' | 'guest';

/**
 * Which part of the app is open. Without Supabase settings, developers can look
 * around in a preview; a published app stays closed.
 */
export function getAccess(auth: AuthState, isDevelopment: boolean): Access {
  if (auth.status === 'unconfigured') return isDevelopment ? 'app' : 'guest';
  if (auth.status !== 'member') return 'guest';
  return auth.learner.hasCompletedOnboarding ? 'app' : 'onboarding';
}

/** The route in `src/app/_layout.tsx` that each learner is sent to from closed pages. */
export const startRoute = {
  app: '(tabs)',
  onboarding: 'onboarding',
  guest: '(auth)',
} as const satisfies Record<Access, string>;
