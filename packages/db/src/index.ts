/**
 * Database Package
 *
 * PostgreSQL database access for The Membrane via Drizzle ORM.
 *
 * @module @membrane/db
 */

// Schema exports
export * from './schema.js';

// Client exports
export { createDb, getDb, type DbClient, type DbSchema } from './client.js';
