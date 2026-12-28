import type { SupportedStorage } from '@supabase/supabase-js';

/** On web, Supabase keeps the session in localStorage. Native: see `.native.ts`. */
export const sessionStorage: SupportedStorage | undefined = undefined;
