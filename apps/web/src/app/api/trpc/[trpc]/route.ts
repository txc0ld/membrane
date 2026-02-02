/**
 * tRPC API Route Handler
 *
 * Handles all tRPC requests.
 */

import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import type { NextRequest } from 'next/server';

import { appRouter, createContext } from '@membrane/api';
import { getDb } from '@membrane/db';
import { auth } from '@clerk/nextjs/server';

async function handler(request: NextRequest): Promise<Response> {
  const { userId, sessionId } = await auth();

  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req: request,
    router: appRouter,
    createContext: () =>
      createContext({
        user: userId !== null
          ? {
              id: userId,
              email: '', // Clerk doesn't expose email in auth(), would need getAuth()
              displayName: null,
            }
          : null,
        db: getDb(),
        sessionId,
      }),
    onError:
      process.env.NODE_ENV === 'development'
        ? ({ path, error }) => {
            console.error(`tRPC error on ${path ?? 'unknown'}:`, error);
          }
        : undefined,
  });
}

export { handler as GET, handler as POST };
