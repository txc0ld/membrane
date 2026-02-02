/**
 * tRPC Router Base
 *
 * Base tRPC router and procedure definitions.
 *
 * @module @membrane/api
 */

import { initTRPC, TRPCError } from '@trpc/server';
import superjson from 'superjson';

import type { Context, SessionUser } from './context.js';

/**
 * Initialize tRPC with context and superjson transformer
 */
const t = initTRPC.context<Context>().create({
  transformer: superjson,
  errorFormatter({ shape }) {
    return shape;
  },
});

/**
 * Export reusable router and procedures
 */
export const router = t.router;
export const publicProcedure = t.procedure;
export const createCallerFactory = t.createCallerFactory;

/**
 * Auth context with guaranteed user for routers
 */
export interface AuthenticatedContext extends Context {
  user: SessionUser;
}

/**
 * Auth-protected procedure
 * Requires a valid user session
 */
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (ctx.user === null) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'You must be logged in to access this resource',
    });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    } satisfies AuthenticatedContext,
  });
});
