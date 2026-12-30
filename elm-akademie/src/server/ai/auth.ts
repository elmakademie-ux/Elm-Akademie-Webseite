import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '@/lib/database.types';

import type { AiConfig } from './config';
import { HttpError } from './http';

export type LearnerSession = {
  userId: string;
  /** Acts with the learner's own rights, so Row Level Security applies. */
  db: SupabaseClient<Database>;
};

export type CreateDb = (config: AiConfig, token: string) => SupabaseClient<Database>;

export const createUserDb: CreateDb = (config, token) =>
  createClient<Database>(config.supabaseUrl, config.supabaseKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

/**
 * Checks the learner's Supabase session token with Supabase itself. The server
 * never trusts an ID sent in the request body.
 */
export async function authenticate(
  request: Request,
  config: AiConfig,
  createDb: CreateDb = createUserDb,
): Promise<LearnerSession> {
  const header = request.headers.get('Authorization') ?? '';
  const match = /^Bearer\s+(\S+)$/i.exec(header);
  if (!match) throw new HttpError(401, 'unauthorized', 'Bitte melde dich an.');
  const token = match[1]!;

  const db = createDb(config, token);
  let userId: string | undefined;
  try {
    const { data, error } = await db.auth.getUser(token);
    if (!error) userId = data.user?.id;
  } catch {
    throw new HttpError(503, 'auth_unavailable', 'Die Anmeldung ist gerade nicht erreichbar.');
  }
  if (!userId) throw new HttpError(401, 'unauthorized', 'Bitte melde dich neu an.');
  return { userId, db };
}
