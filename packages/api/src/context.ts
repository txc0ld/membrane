/**
 * tRPC Context
 *
 * Request context for tRPC routers including user session and database.
 *
 * @module @membrane/api
 */

import { type DbClient } from '@membrane/db';

/**
 * Session user from Clerk
 */
export interface SessionUser {
  readonly id: string;
  readonly email: string;
  readonly displayName: string | null;
}

/**
 * tRPC context passed to all procedures
 */
export interface Context {
  readonly user: SessionUser | null;
  readonly db: DbClient;
  readonly sessionId: string | null;
  readonly requestId: string;
}

/**
 * Options for creating context
 */
export interface CreateContextOptions {
  readonly user: SessionUser | null;
  readonly db: DbClient;
  readonly sessionId: string | null;
}

/**
 * Create a tRPC context for a request
 */
export function createContext(opts: CreateContextOptions): Context {
  return {
    user: opts.user,
    db: opts.db,
    sessionId: opts.sessionId,
    requestId: crypto.randomUUID(),
  };
}
