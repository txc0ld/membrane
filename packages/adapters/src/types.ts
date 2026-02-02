/**
 * Protocol Adapter Types
 *
 * Shared interfaces for all protocol adapters (MCP, OpenAPI).
 *
 * @module @membrane/adapters
 */

import type {
  AgentCapability,
  AgentManifest,
  UAPError,
  UAPEvent,
  UAPRequest,
  UAPResponse,
} from '@membrane/uap';

/**
 * Adapter status
 */
export type AdapterStatus = 'ready' | 'connecting' | 'error' | 'disconnected';

/**
 * Connection options for an adapter
 */
export interface ConnectionOptions {
  readonly timeout?: number;
  readonly retryAttempts?: number;
  readonly retryDelayMs?: number;
}

/**
 * Result of discovering an agent's capabilities
 */
export interface DiscoveryResult {
  readonly success: boolean;
  readonly manifest: AgentManifest | null;
  readonly error?: UAPError;
  readonly discoveredAt: Date;
}

/**
 * Invocation result (non-streaming)
 */
export interface InvocationResult {
  readonly success: boolean;
  readonly response: UAPResponse | null;
  readonly error?: UAPError;
  readonly durationMs: number;
}

/**
 * Streaming callback
 */
export type StreamCallback = (event: UAPEvent) => void;

/**
 * Protocol adapter interface
 *
 * All protocol adapters (MCP, OpenAPI, etc.) implement this interface.
 */
export interface ProtocolAdapter {
  /**
   * Adapter identifier (e.g., 'mcp', 'openapi')
   */
  readonly protocol: string;

  /**
   * Current connection status
   */
  readonly status: AdapterStatus;

  /**
   * Discover agent capabilities from an endpoint
   */
  discover(endpoint: string, options?: ConnectionOptions): Promise<DiscoveryResult>;

  /**
   * Invoke an agent capability
   */
  invoke(
    manifest: AgentManifest,
    capability: AgentCapability,
    request: UAPRequest
  ): Promise<InvocationResult>;

  /**
   * Invoke with streaming response
   */
  invokeStream(
    manifest: AgentManifest,
    capability: AgentCapability,
    request: UAPRequest,
    onEvent: StreamCallback
  ): Promise<void>;

  /**
   * Check if this adapter can handle a given manifest
   */
  canHandle(manifest: AgentManifest): boolean;

  /**
   * Connect to an agent (optional pre-connection)
   */
  connect?(endpoint: string, options?: ConnectionOptions): Promise<void>;

  /**
   * Disconnect from an agent
   */
  disconnect?(): Promise<void>;
}

/**
 * Adapter registry for managing multiple protocol adapters
 */
export interface AdapterRegistry {
  /**
   * Register a protocol adapter
   */
  register(adapter: ProtocolAdapter): void;

  /**
   * Get an adapter by protocol name
   */
  getByProtocol(protocol: string): ProtocolAdapter | undefined;

  /**
   * Find the best adapter for a manifest
   */
  findForManifest(manifest: AgentManifest): ProtocolAdapter | undefined;

  /**
   * List all registered adapters
   */
  list(): readonly ProtocolAdapter[];
}
