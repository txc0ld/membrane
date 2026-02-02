/**
 * The Membrane - Database Schema
 *
 * PostgreSQL schema for The Membrane using Drizzle ORM.
 * Covers users, threads, messages, agents, permissions, credentials, and audit logs.
 *
 * @module @membrane/db
 */

import { relations } from 'drizzle-orm';
import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
  integer,
  bigint,
  jsonb,
  inet,
  index,
  uniqueIndex,
  decimal,
} from 'drizzle-orm/pg-core';

/**
 * User subscription tiers
 */
export const SUBSCRIPTION_TIERS = ['free', 'pro', 'power', 'team', 'business', 'enterprise'] as const;
export type SubscriptionTier = (typeof SUBSCRIPTION_TIERS)[number];

/**
 * Users table
 */
export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: varchar('email', { length: 255 }).unique().notNull(),
    emailVerified: boolean('email_verified').default(false).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),

    // Profile
    displayName: varchar('display_name', { length: 255 }),
    avatarUrl: text('avatar_url'),
    timezone: varchar('timezone', { length: 100 }).default('UTC').notNull(),
    locale: varchar('locale', { length: 20 }).default('en-US').notNull(),

    // Settings
    preferences: jsonb('preferences').default({}).notNull(),

    // Subscription
    subscriptionTier: varchar('subscription_tier', { length: 50 }).default('free').notNull(),
    subscriptionExpiresAt: timestamp('subscription_expires_at'),

    // External auth (Clerk)
    clerkUserId: varchar('clerk_user_id', { length: 255 }).unique(),
  },
  (table) => [
    index('idx_users_email').on(table.email),
    index('idx_users_clerk_id').on(table.clerkUserId),
  ]
);

/**
 * Agent verification tiers
 */
export const VERIFICATION_TIERS = ['unverified', 'verified', 'certified', 'native'] as const;
export type VerificationTier = (typeof VERIFICATION_TIERS)[number];

/**
 * Agents table (cached from registry)
 */
export const agents = pgTable(
  'agents',
  {
    id: varchar('id', { length: 255 }).primaryKey(),
    manifest: jsonb('manifest').notNull(),
    manifestUrl: text('manifest_url').notNull(),
    manifestFetchedAt: timestamp('manifest_fetched_at').notNull(),

    // Verification
    verificationTier: varchar('verification_tier', { length: 50 }).default('unverified').notNull(),
    verifiedAt: timestamp('verified_at'),

    // Metrics
    totalInvocations: bigint('total_invocations', { mode: 'number' }).default(0).notNull(),
    totalUsers: bigint('total_users', { mode: 'number' }).default(0).notNull(),
    avgRating: decimal('avg_rating', { precision: 3, scale: 2 }),

    // Listing
    listed: boolean('listed').default(false).notNull(),
    featured: boolean('featured').default(false).notNull(),
    categories: text('categories').array(),

    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_agents_verification').on(table.verificationTier),
    index('idx_agents_listed').on(table.listed),
  ]
);

/**
 * Threads table
 */
export const threads = pgTable(
  'threads',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),

    // Metadata
    title: varchar('title', { length: 500 }),

    // State
    agentContexts: jsonb('agent_contexts').default({}).notNull(),
    userContext: jsonb('user_context').default({}).notNull(),

    // Workflow
    activeWorkflowId: uuid('active_workflow_id'),

    // Organization
    archived: boolean('archived').default(false).notNull(),
    pinned: boolean('pinned').default(false).notNull(),
  },
  (table) => [index('idx_threads_user').on(table.userId, table.updatedAt)]
);

/**
 * Message roles
 */
export const MESSAGE_ROLES = ['user', 'agent', 'system'] as const;
export type MessageRole = (typeof MESSAGE_ROLES)[number];

/**
 * Messages table
 */
export const messages = pgTable(
  'messages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    threadId: uuid('thread_id')
      .notNull()
      .references(() => threads.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),

    // Content
    role: varchar('role', { length: 50 }).notNull(),
    agentId: varchar('agent_id', { length: 255 }),
    content: jsonb('content').notNull(),

    // Agent metadata
    capabilityUsed: varchar('capability_used', { length: 255 }),
    invocationId: uuid('invocation_id'),

    // Metrics
    tokensInput: integer('tokens_input'),
    tokensOutput: integer('tokens_output'),
    durationMs: integer('duration_ms'),
    costCents: integer('cost_cents'),
  },
  (table) => [index('idx_messages_thread').on(table.threadId, table.createdAt)]
);

/**
 * Artifacts table
 */
export const artifacts = pgTable(
  'artifacts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    threadId: uuid('thread_id')
      .notNull()
      .references(() => threads.id, { onDelete: 'cascade' }),
    messageId: uuid('message_id').references(() => messages.id),
    createdAt: timestamp('created_at').defaultNow().notNull(),

    // Metadata
    name: varchar('name', { length: 500 }).notNull(),
    mimeType: varchar('mime_type', { length: 255 }).notNull(),
    sizeBytes: bigint('size_bytes', { mode: 'number' }),

    // Storage
    storageBackend: varchar('storage_backend', { length: 50 }).notNull(),
    storagePath: text('storage_path').notNull(),

    // Source
    createdByAgent: varchar('created_by_agent', { length: 255 }),

    // Access
    public: boolean('public').default(false).notNull(),
    expiresAt: timestamp('expires_at'),
  },
  (table) => [index('idx_artifacts_thread').on(table.threadId, table.createdAt)]
);

/**
 * Grant types
 */
export const GRANT_TYPES = ['session', 'persistent', 'one_time'] as const;
export type GrantType = (typeof GRANT_TYPES)[number];

/**
 * Permission grants table
 */
export const permissionGrants = pgTable(
  'permission_grants',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    agentId: varchar('agent_id', { length: 255 }).notNull(),

    scope: varchar('scope', { length: 255 }).notNull(),
    grantType: varchar('grant_type', { length: 50 }).notNull(),

    grantedAt: timestamp('granted_at').defaultNow().notNull(),
    expiresAt: timestamp('expires_at'),
    revokedAt: timestamp('revoked_at'),

    constraints: jsonb('constraints').default({}).notNull(),

    // Usage tracking
    usageCount: integer('usage_count').default(0).notNull(),
    lastUsedAt: timestamp('last_used_at'),
  },
  (table) => [
    index('idx_permissions_user_agent').on(table.userId, table.agentId),
    uniqueIndex('uidx_permission_grant').on(
      table.userId,
      table.agentId,
      table.scope,
      table.grantType
    ),
  ]
);

/**
 * Credential types
 */
export const CREDENTIAL_TYPES = ['api_key', 'oauth_token', 'password'] as const;
export type CredentialType = (typeof CREDENTIAL_TYPES)[number];

/**
 * Service types
 */
export const SERVICE_TYPES = ['agent', 'oauth_provider', 'api_key'] as const;
export type ServiceType = (typeof SERVICE_TYPES)[number];

/**
 * Credentials table (encrypted)
 */
export const credentials = pgTable(
  'credentials',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    // What this credential is for
    serviceType: varchar('service_type', { length: 100 }).notNull(),
    serviceId: varchar('service_id', { length: 255 }).notNull(),

    // Encrypted data (stored as base64)
    credentialType: varchar('credential_type', { length: 50 }).notNull(),
    encryptedData: text('encrypted_data').notNull(),
    encryptionKeyId: varchar('encryption_key_id', { length: 100 }).notNull(),
    iv: text('iv').notNull(),

    // OAuth metadata
    oauthScopes: text('oauth_scopes').array(),
    oauthExpiresAt: timestamp('oauth_expires_at'),
    oauthRefreshTokenEncrypted: text('oauth_refresh_token_encrypted'),

    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('uidx_credentials_user_service').on(
      table.userId,
      table.serviceType,
      table.serviceId
    ),
  ]
);

/**
 * Invocation statuses
 */
export const INVOCATION_STATUSES = ['pending', 'running', 'completed', 'failed'] as const;
export type InvocationStatus = (typeof INVOCATION_STATUSES)[number];

/**
 * Invocations table (for billing and debugging)
 */
export const invocations = pgTable(
  'invocations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    threadId: uuid('thread_id').references(() => threads.id),
    messageId: uuid('message_id').references(() => messages.id),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),

    agentId: varchar('agent_id', { length: 255 }).notNull(),
    capabilityId: varchar('capability_id', { length: 255 }).notNull(),

    // Timing
    startedAt: timestamp('started_at').notNull(),
    completedAt: timestamp('completed_at'),

    // Status
    status: varchar('status', { length: 50 }).notNull(),
    errorCode: varchar('error_code', { length: 100 }),
    errorMessage: text('error_message'),

    // Usage
    tokensInput: integer('tokens_input'),
    tokensOutput: integer('tokens_output'),
    costCents: integer('cost_cents'),

    // Permissions
    scopesUsed: text('scopes_used').array(),
    approvalRequired: boolean('approval_required'),
    approvalGranted: boolean('approval_granted'),
  },
  (table) => [
    index('idx_invocations_user').on(table.userId, table.startedAt),
    index('idx_invocations_agent').on(table.agentId, table.startedAt),
  ]
);

/**
 * Audit log action types
 */
export const AUDIT_ACTION_TYPES = [
  'agent.invoke',
  'agent.stream',
  'permission.grant',
  'permission.revoke',
  'credential.create',
  'credential.delete',
  'thread.create',
  'thread.delete',
  'user.login',
  'user.logout',
] as const;
export type AuditActionType = (typeof AUDIT_ACTION_TYPES)[number];

/**
 * Audit log statuses
 */
export const AUDIT_STATUSES = ['success', 'denied', 'error'] as const;
export type AuditStatus = (typeof AUDIT_STATUSES)[number];

/**
 * Audit logs table
 */
export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    timestamp: timestamp('timestamp').defaultNow().notNull(),

    // Actor
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    sessionId: uuid('session_id').notNull(),
    ipAddress: inet('ip_address'),
    userAgent: text('user_agent'),

    // Action
    actionType: varchar('action_type', { length: 100 }).notNull(),
    agentId: varchar('agent_id', { length: 255 }),
    capabilityId: varchar('capability_id', { length: 255 }),

    // Context
    threadId: uuid('thread_id'),
    requestId: uuid('request_id'),

    // Data (hashed for sensitive actions)
    inputHash: varchar('input_hash', { length: 64 }),
    outputHash: varchar('output_hash', { length: 64 }),
    inputPreview: text('input_preview'),
    outputPreview: text('output_preview'),

    // Permissions
    scopesUsed: text('scopes_used').array(),
    approvalRequired: boolean('approval_required'),
    approvalGranted: boolean('approval_granted'),

    // Result
    status: varchar('status', { length: 50 }).notNull(),
    errorCode: varchar('error_code', { length: 100 }),

    // Metadata
    durationMs: integer('duration_ms'),
    tokensUsed: integer('tokens_used'),
    costCents: integer('cost_cents'),
  },
  (table) => [
    index('idx_audit_user_time').on(table.userId, table.timestamp),
    index('idx_audit_agent_time').on(table.agentId, table.timestamp),
    index('idx_audit_action').on(table.actionType, table.timestamp),
  ]
);

// ============================================================================
// Relations
// ============================================================================

export const usersRelations = relations(users, ({ many }) => ({
  threads: many(threads),
  permissionGrants: many(permissionGrants),
  credentials: many(credentials),
  invocations: many(invocations),
  auditLogs: many(auditLogs),
}));

export const threadsRelations = relations(threads, ({ one, many }) => ({
  user: one(users, {
    fields: [threads.userId],
    references: [users.id],
  }),
  messages: many(messages),
  artifacts: many(artifacts),
}));

export const messagesRelations = relations(messages, ({ one, many }) => ({
  thread: one(threads, {
    fields: [messages.threadId],
    references: [threads.id],
  }),
  artifacts: many(artifacts),
}));

export const artifactsRelations = relations(artifacts, ({ one }) => ({
  thread: one(threads, {
    fields: [artifacts.threadId],
    references: [threads.id],
  }),
  message: one(messages, {
    fields: [artifacts.messageId],
    references: [messages.id],
  }),
}));

export const permissionGrantsRelations = relations(permissionGrants, ({ one }) => ({
  user: one(users, {
    fields: [permissionGrants.userId],
    references: [users.id],
  }),
}));

export const credentialsRelations = relations(credentials, ({ one }) => ({
  user: one(users, {
    fields: [credentials.userId],
    references: [users.id],
  }),
}));

export const invocationsRelations = relations(invocations, ({ one }) => ({
  user: one(users, {
    fields: [invocations.userId],
    references: [users.id],
  }),
  thread: one(threads, {
    fields: [invocations.threadId],
    references: [threads.id],
  }),
  message: one(messages, {
    fields: [invocations.messageId],
    references: [messages.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));
