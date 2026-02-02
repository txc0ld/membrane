/**
 * Universal Agent Protocol (UAP) - Zod Schemas
 *
 * Runtime validation schemas for UAP types.
 *
 * @module @membrane/uap
 */

import { z } from 'zod';

import { PERMISSION_SCOPES, UAP_VERSION } from './types.js';

/**
 * Permission scope schema
 */
export const permissionScopeSchema = z.enum(
  Object.keys(PERMISSION_SCOPES) as [string, ...string[]]
);

/**
 * Risk level schema
 */
export const riskLevelSchema = z.enum(['low', 'medium', 'high', 'critical']);

/**
 * Agent provider schema
 */
export const agentProviderSchema = z.object({
  name: z.string().min(1).max(255),
  url: z.string().url(),
  supportEmail: z.string().email(),
});

/**
 * Agent pricing schema
 */
export const agentPricingSchema = z.object({
  model: z.enum(['free', 'freemium', 'paid', 'usage']),
  freeTier: z
    .object({
      invocationsPerMonth: z.number().int().positive(),
    })
    .optional(),
  paidTier: z
    .object({
      priceCents: z.number().int().nonnegative(),
      period: z.enum(['month', 'year']),
      invocations: z.union([z.literal('unlimited'), z.number().int().positive()]),
    })
    .optional(),
});

/**
 * UI hints schema
 */
export const uiHintsSchema = z.object({
  inputMode: z.enum(['chat', 'form', 'canvas', 'terminal']),
  outputMode: z.enum(['chat', 'structured', 'document', 'canvas']),
  supportsStreaming: z.boolean(),
});

/**
 * Agent capability schema
 */
export const agentCapabilitySchema = z.object({
  id: z.string().min(1).max(255),
  name: z.string().min(1).max(255),
  description: z.string().min(1).max(2000),
  inputSchema: z.record(z.unknown()),
  outputSchema: z.record(z.unknown()),
  permissionsRequired: z.array(permissionScopeSchema),
  permissionsOptional: z.array(permissionScopeSchema).optional(),
  estimatedDuration: z.record(z.number().int().positive()).optional(),
  uiHints: uiHintsSchema,
});

/**
 * Agent authentication schema
 */
export const agentAuthenticationSchema = z.object({
  type: z.enum(['none', 'api_key', 'oauth2', 'custom']),
  authorizationUrl: z.string().url().optional(),
  tokenUrl: z.string().url().optional(),
  scopes: z.array(z.string()).optional(),
});

/**
 * Agent endpoints schema
 */
export const agentEndpointsSchema = z.object({
  invoke: z.string().url(),
  stream: z.string().url().optional(),
  status: z.string().url().optional(),
  webhookConfig: z.string().url().optional(),
});

/**
 * Agent rate limits schema
 */
export const agentRateLimitsSchema = z.object({
  requestsPerMinute: z.number().int().positive(),
  concurrentRequests: z.number().int().positive(),
});

/**
 * Agent compliance schema
 */
export const agentComplianceSchema = z.object({
  dataRetention: z.string(),
  dataRegions: z.array(z.string()),
  certifications: z.array(z.string()),
});

/**
 * Agent manifest schema - validates agent discovery documents
 */
export const agentManifestSchema = z.object({
  $schema: z.string().optional(),
  uapVersion: z.literal(UAP_VERSION),
  agent: z.object({
    id: z
      .string()
      .min(1)
      .max(255)
      .regex(/^[a-zA-Z0-9_-]+$/),
    name: z.string().min(1).max(255),
    slug: z
      .string()
      .min(1)
      .max(100)
      .regex(/^[a-z0-9-]+$/),
    description: z.string().min(1).max(2000),
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    provider: agentProviderSchema,
    iconUrl: z.string().url().optional(),
    categories: z.array(z.string().min(1).max(50)).min(1).max(10),
    pricing: agentPricingSchema.optional(),
  }),
  capabilities: z.array(agentCapabilitySchema).min(1),
  authentication: agentAuthenticationSchema,
  endpoints: agentEndpointsSchema,
  rateLimits: agentRateLimitsSchema.optional(),
  compliance: agentComplianceSchema.optional(),
  permissionJustifications: z.record(z.string()).optional(),
});

/**
 * Artifact reference schema
 */
export const artifactReferenceSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['document', 'image', 'audio', 'video', 'code', 'data']),
  name: z.string().min(1).max(500),
  url: z.string().url(),
  mimeType: z.string().optional(),
  sizeBytes: z.number().int().nonnegative().optional(),
});

/**
 * User context schema
 */
export const userContextSchema = z.object({
  timezone: z.string(),
  locale: z.string(),
  preferences: z.record(z.unknown()).optional(),
});

/**
 * Conversation message schema
 */
export const conversationMessageSchema = z.object({
  role: z.enum(['user', 'agent', 'system']),
  content: z.string(),
  agentId: z.string().optional(),
  timestamp: z.string().datetime().optional(),
});

/**
 * Request context schema
 */
export const requestContextSchema = z.object({
  threadId: z.string().uuid(),
  userContext: userContextSchema,
  conversationHistory: z.array(conversationMessageSchema).optional(),
  artifacts: z.array(artifactReferenceSchema).optional(),
});

/**
 * Callback config schema
 */
export const callbackConfigSchema = z.object({
  webhookUrl: z.string().url(),
  events: z.array(z.enum(['progress', 'complete', 'error'])),
});

/**
 * UAP request schema
 */
export const uapRequestSchema = z.object({
  uapVersion: z.literal(UAP_VERSION),
  requestId: z.string().min(1),
  capability: z.string().min(1),
  input: z.record(z.unknown()),
  context: requestContextSchema,
  permissions: z.object({
    granted: z.array(permissionScopeSchema),
    sessionToken: z.string().min(1),
  }),
  callback: callbackConfigSchema.optional(),
});

/**
 * Usage metrics schema
 */
export const usageMetricsSchema = z.object({
  tokensInput: z.number().int().nonnegative().optional(),
  tokensOutput: z.number().int().nonnegative().optional(),
  costCents: z.number().int().nonnegative().optional(),
  durationMs: z.number().int().nonnegative().optional(),
});

/**
 * UAP error schema
 */
export const uapErrorSchema = z.object({
  category: z.enum(['agent', 'permission', 'protocol', 'timeout', 'rate', 'membrane']),
  code: z.string().min(1),
  message: z.string().min(1),
  details: z.string().optional(),
  source: z.enum(['agent', 'membrane', 'user', 'network']),
  agentId: z.string().optional(),
  retryable: z.boolean(),
  retryAfterMs: z.number().int().positive().optional(),
  suggestedAction: z.string().optional(),
});

/**
 * Progress event schema
 */
export const progressEventSchema = z.object({
  event: z.literal('progress'),
  requestId: z.string(),
  data: z.object({
    stage: z.string(),
    message: z.string(),
    progressPercent: z.number().min(0).max(100).optional(),
  }),
});

/**
 * Partial event schema
 */
export const partialEventSchema = z.object({
  event: z.literal('partial'),
  requestId: z.string(),
  data: z.object({
    delta: z.record(z.unknown()),
  }),
});

/**
 * Complete event schema
 */
export const completeEventSchema = z.object({
  event: z.literal('complete'),
  requestId: z.string(),
  data: z.object({
    output: z.record(z.unknown()),
    usage: usageMetricsSchema.optional(),
    artifactsCreated: z.array(artifactReferenceSchema).optional(),
  }),
});

/**
 * Error event schema
 */
export const errorEventSchema = z.object({
  event: z.literal('error'),
  requestId: z.string(),
  error: uapErrorSchema,
});

/**
 * UAP event schema (discriminated union)
 */
export const uapEventSchema = z.discriminatedUnion('event', [
  progressEventSchema,
  partialEventSchema,
  completeEventSchema,
  errorEventSchema,
]);

/**
 * UAP success response schema
 */
export const uapResponseSchema = z.object({
  success: z.literal(true),
  requestId: z.string(),
  output: z.record(z.unknown()),
  usage: usageMetricsSchema.optional(),
  artifactsCreated: z.array(artifactReferenceSchema).optional(),
});

/**
 * UAP failure response schema
 */
export const uapFailureResponseSchema = z.object({
  success: z.literal(false),
  error: uapErrorSchema,
});

/**
 * Grant type schema
 */
export const grantTypeSchema = z.enum(['session', 'persistent', 'one_time']);

/**
 * Approval level schema
 */
export const approvalLevelSchema = z.enum(['none', 'passive', 'active', 'explicit', 'critical']);

/**
 * Verification tier schema
 */
export const verificationTierSchema = z.enum(['unverified', 'verified', 'certified', 'native']);

/**
 * Type exports from Zod schemas
 */
export type AgentManifestInput = z.input<typeof agentManifestSchema>;
export type UAPRequestInput = z.input<typeof uapRequestSchema>;
export type UAPEventInput = z.input<typeof uapEventSchema>;
