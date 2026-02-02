/**
 * API Package
 *
 * tRPC routers and Hono API for The Membrane.
 *
 * @module @membrane/api
 */

import { router } from './trpc.js';
import { agentsRouter } from './routers/agents.js';
import { messagesRouter } from './routers/messages.js';
import { threadsRouter } from './routers/threads.js';

/**
 * Root tRPC router combining all sub-routers
 */
export const appRouter = router({
  threads: threadsRouter,
  messages: messagesRouter,
  agents: agentsRouter,
});

/**
 * App router type for client inference
 */
export type AppRouter = typeof appRouter;

// Re-export context utilities
export { createContext, type Context, type CreateContextOptions, type SessionUser } from './context.js';

// Re-export procedure types (only public-facing utilities)
export { createCallerFactory, publicProcedure, router } from './trpc.js';

// Re-export sub-routers for extensibility
export { threadsRouter } from './routers/threads.js';
export { messagesRouter } from './routers/messages.js';
export { agentsRouter } from './routers/agents.js';
