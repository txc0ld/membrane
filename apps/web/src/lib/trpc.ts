/**
 * tRPC Client Configuration
 *
 * Client-side tRPC setup with React Query integration.
 */

import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '@membrane/api';

/**
 * tRPC React client
 */
export const trpc = createTRPCReact<AppRouter>();
