/**
 * Universal Agent Protocol (UAP) - Core Types
 *
 * UAP is the standard contract between The Membrane and any agent.
 * It defines discovery, authentication, invocation, streaming, and artifacts.
 *
 * @module @membrane/uap
 */

/**
 * UAP protocol version
 */
export const UAP_VERSION = '1.0' as const;

/**
 * Permission scope definitions
 * Maps scope identifiers to their risk levels and descriptions
 */
export const PERMISSION_SCOPES = {
  'network:read': { risk: 'low', description: 'Read from external URLs' },
  'network:write': { risk: 'medium', description: 'Post to external URLs' },
  'files:read': { risk: 'medium', description: "Read user's files in Membrane" },
  'files:write': { risk: 'medium', description: 'Create/modify files in Membrane' },
  'calendar:read': { risk: 'medium', description: 'Read calendar events' },
  'calendar:write': { risk: 'high', description: 'Create/modify calendar events' },
  'email:read': { risk: 'high', description: 'Read emails' },
  'email:write': { risk: 'critical', description: 'Send emails' },
  'payments:read': { risk: 'high', description: 'View payment history' },
  'payments:write': { risk: 'critical', description: 'Initiate payments' },
  'code:execute': { risk: 'critical', description: 'Run arbitrary code' },
  'browser:control': { risk: 'critical', description: 'Control browser automation' },
  'context:persist': { risk: 'low', description: 'Store session-specific state' },
} as const;

export type PermissionScope = keyof typeof PERMISSION_SCOPES;
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

/**
 * Agent provider information
 */
export interface AgentProvider {
  readonly name: string;
  readonly url: string;
  readonly supportEmail: string;
}

/**
 * Agent pricing model
 */
export interface AgentPricing {
  readonly model: 'free' | 'freemium' | 'paid' | 'usage';
  readonly freeTier?: {
    readonly invocationsPerMonth: number;
  };
  readonly paidTier?: {
    readonly priceCents: number;
    readonly period: 'month' | 'year';
    readonly invocations: 'unlimited' | number;
  };
}

/**
 * UI hints for capability rendering
 */
export interface UIHints {
  readonly inputMode: 'chat' | 'form' | 'canvas' | 'terminal';
  readonly outputMode: 'chat' | 'structured' | 'document' | 'canvas';
  readonly supportsStreaming: boolean;
}

/**
 * Agent capability definition
 */
export interface AgentCapability {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly inputSchema: Record<string, unknown>;
  readonly outputSchema: Record<string, unknown>;
  readonly permissionsRequired: readonly PermissionScope[];
  readonly permissionsOptional?: readonly PermissionScope[];
  readonly estimatedDuration?: Record<string, number>;
  readonly uiHints: UIHints;
}

/**
 * Agent authentication configuration
 */
export interface AgentAuthentication {
  readonly type: 'none' | 'api_key' | 'oauth2' | 'custom';
  readonly authorizationUrl?: string;
  readonly tokenUrl?: string;
  readonly scopes?: readonly string[];
}

/**
 * Agent endpoints
 */
export interface AgentEndpoints {
  readonly invoke: string;
  readonly stream?: string;
  readonly status?: string;
  readonly webhookConfig?: string;
}

/**
 * Agent rate limits
 */
export interface AgentRateLimits {
  readonly requestsPerMinute: number;
  readonly concurrentRequests: number;
}

/**
 * Agent compliance information
 */
export interface AgentCompliance {
  readonly dataRetention: string;
  readonly dataRegions: readonly string[];
  readonly certifications: readonly string[];
}

/**
 * Agent manifest - the core discovery document
 * Published at /.well-known/uap-manifest.json
 */
export interface AgentManifest {
  readonly $schema?: string;
  readonly uapVersion: typeof UAP_VERSION;
  readonly agent: {
    readonly id: string;
    readonly name: string;
    readonly slug: string;
    readonly description: string;
    readonly version: string;
    readonly provider: AgentProvider;
    readonly iconUrl?: string;
    readonly categories: readonly string[];
    readonly pricing?: AgentPricing;
  };
  readonly capabilities: readonly AgentCapability[];
  readonly authentication: AgentAuthentication;
  readonly endpoints: AgentEndpoints;
  readonly rateLimits?: AgentRateLimits;
  readonly compliance?: AgentCompliance;
  readonly permissionJustifications?: Record<string, string>;
}

/**
 * Agent verification tier
 */
export type VerificationTier = 'unverified' | 'verified' | 'certified' | 'native';

/**
 * Artifact reference in UAP messages
 */
export interface ArtifactReference {
  readonly id: string;
  readonly type: 'document' | 'image' | 'audio' | 'video' | 'code' | 'data';
  readonly name: string;
  readonly url: string;
  readonly mimeType?: string;
  readonly sizeBytes?: number;
}

/**
 * User context passed to agents
 */
export interface UserContext {
  readonly timezone: string;
  readonly locale: string;
  readonly preferences?: Record<string, unknown>;
}

/**
 * Conversation message for context
 */
export interface ConversationMessage {
  readonly role: 'user' | 'agent' | 'system';
  readonly content: string;
  readonly agentId?: string;
  readonly timestamp?: string;
}

/**
 * Request context for agent invocations
 */
export interface RequestContext {
  readonly threadId: string;
  readonly userContext: UserContext;
  readonly conversationHistory?: readonly ConversationMessage[];
  readonly artifacts?: readonly ArtifactReference[];
}

/**
 * Callback configuration for async operations
 */
export interface CallbackConfig {
  readonly webhookUrl: string;
  readonly events: readonly ('progress' | 'complete' | 'error')[];
}

/**
 * UAP invocation request
 */
export interface UAPRequest {
  readonly uapVersion: typeof UAP_VERSION;
  readonly requestId: string;
  readonly capability: string;
  readonly input: Record<string, unknown>;
  readonly context: RequestContext;
  readonly permissions: {
    readonly granted: readonly PermissionScope[];
    readonly sessionToken: string;
  };
  readonly callback?: CallbackConfig;
}

/**
 * Usage metrics from agent response
 */
export interface UsageMetrics {
  readonly tokensInput?: number;
  readonly tokensOutput?: number;
  readonly costCents?: number;
  readonly durationMs?: number;
}

/**
 * UAP streaming event types
 */
export type UAPEventType = 'progress' | 'partial' | 'complete' | 'error';

/**
 * Progress event during streaming
 */
export interface ProgressEvent {
  readonly event: 'progress';
  readonly requestId: string;
  readonly data: {
    readonly stage: string;
    readonly message: string;
    readonly progressPercent?: number;
  };
}

/**
 * Partial output event during streaming
 */
export interface PartialEvent {
  readonly event: 'partial';
  readonly requestId: string;
  readonly data: {
    readonly delta: Record<string, unknown>;
  };
}

/**
 * Completion event
 */
export interface CompleteEvent {
  readonly event: 'complete';
  readonly requestId: string;
  readonly data: {
    readonly output: Record<string, unknown>;
    readonly usage?: UsageMetrics;
    readonly artifactsCreated?: readonly ArtifactReference[];
  };
}

/**
 * Error event
 */
export interface ErrorEvent {
  readonly event: 'error';
  readonly requestId: string;
  readonly error: UAPError;
}

/**
 * Union of all streaming events
 */
export type UAPEvent = ProgressEvent | PartialEvent | CompleteEvent | ErrorEvent;

/**
 * Error categories for failure attribution
 */
export type ErrorCategory = 'agent' | 'permission' | 'protocol' | 'timeout' | 'rate' | 'membrane';

/**
 * Error source for attribution
 */
export type ErrorSource = 'agent' | 'membrane' | 'user' | 'network';

/**
 * UAP error structure
 */
export interface UAPError {
  readonly category: ErrorCategory;
  readonly code: string;
  readonly message: string;
  readonly details?: string;
  readonly source: ErrorSource;
  readonly agentId?: string;
  readonly retryable: boolean;
  readonly retryAfterMs?: number;
  readonly suggestedAction?: string;
}

/**
 * UAP response (non-streaming)
 */
export interface UAPResponse {
  readonly success: true;
  readonly requestId: string;
  readonly output: Record<string, unknown>;
  readonly usage?: UsageMetrics;
  readonly artifactsCreated?: readonly ArtifactReference[];
}

/**
 * UAP failure response
 */
export interface UAPFailureResponse {
  readonly success: false;
  readonly error: UAPError;
}

/**
 * Grant type for permissions
 */
export type GrantType = 'session' | 'persistent' | 'one_time';

/**
 * Approval level for actions
 */
export type ApprovalLevel = 'none' | 'passive' | 'active' | 'explicit' | 'critical';

/**
 * Permission grant record
 */
export interface PermissionGrant {
  readonly id: string;
  readonly userId: string;
  readonly agentId: string;
  readonly scope: PermissionScope;
  readonly grantType: GrantType;
  readonly grantedAt: Date;
  readonly expiresAt?: Date;
  readonly revokedAt?: Date;
  readonly constraints?: Record<string, unknown>;
  readonly usageCount?: number;
  readonly lastUsedAt?: Date;
}

/**
 * Agent handoff for multi-agent orchestration
 */
export interface AgentHandoff {
  readonly fromAgent: string;
  readonly toAgent: string;
  readonly threadId: string;
  readonly summary: string;
  readonly artifactsCreated: readonly string[];
  readonly suggestedNextSteps: readonly string[];
  readonly relevantContext?: Record<string, unknown>;
  readonly limitationsHit?: readonly string[];
  readonly userPreferencesNoted?: readonly string[];
}
