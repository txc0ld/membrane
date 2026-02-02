/**
 * Adapters Package
 *
 * Protocol adapters for translating between UAP and native agent protocols.
 *
 * @module @membrane/adapters
 */

// Types
export type {
  AdapterStatus,
  ConnectionOptions,
  DiscoveryResult,
  InvocationResult,
  StreamCallback,
  ProtocolAdapter,
  AdapterRegistry,
} from './types.js';

// Registry
export { createAdapterRegistry } from './registry.js';
