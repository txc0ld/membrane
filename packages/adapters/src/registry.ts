/**
 * Adapter Registry
 *
 * Central registry for protocol adapters.
 *
 * @module @membrane/adapters
 */

import type { AgentManifest } from '@membrane/uap';

import type { AdapterRegistry, ProtocolAdapter } from './types.js';

/**
 * Create an adapter registry
 */
export function createAdapterRegistry(): AdapterRegistry {
  const adapters = new Map<string, ProtocolAdapter>();

  return {
    register(adapter: ProtocolAdapter): void {
      adapters.set(adapter.protocol, adapter);
    },

    getByProtocol(protocol: string): ProtocolAdapter | undefined {
      return adapters.get(protocol);
    },

    findForManifest(manifest: AgentManifest): ProtocolAdapter | undefined {
      for (const adapter of adapters.values()) {
        if (adapter.canHandle(manifest)) {
          return adapter;
        }
      }
      return undefined;
    },

    list(): readonly ProtocolAdapter[] {
      return Array.from(adapters.values());
    },
  };
}
