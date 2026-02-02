/**
 * Database Client
 *
 * Singleton Neon PostgreSQL client for The Membrane.
 *
 * @module @membrane/db
 */

import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';

import * as schema from './schema.js';

const DATABASE_URL_KEY = 'DATABASE_URL';

function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

/**
 * Create a database client connected to Neon PostgreSQL.
 * Validates DATABASE_URL is present.
 */
export function createDb(): ReturnType<typeof drizzle<typeof schema>> {
  const databaseUrl = getRequiredEnv(DATABASE_URL_KEY);
  const sql = neon(databaseUrl);
  return drizzle(sql, { schema });
}

/**
 * Lazy-initialized database client singleton.
 * Access via `getDb()` to ensure initialization.
 */
let dbInstance: ReturnType<typeof drizzle<typeof schema>> | undefined;

/**
 * Get the database client singleton.
 * Creates the client on first access.
 */
export function getDb(): ReturnType<typeof drizzle<typeof schema>> {
  if (dbInstance === undefined) {
    dbInstance = createDb();
  }
  return dbInstance;
}

/**
 * Database schema type export
 */
export type DbSchema = typeof schema;

/**
 * Database client type
 */
export type DbClient = ReturnType<typeof createDb>;
