/**
 * Threads Router
 *
 * tRPC router for thread CRUD operations.
 *
 * @module @membrane/api
 */

import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';

import { threads } from '@membrane/db';

import { protectedProcedure, router } from '../trpc.js';

export const threadsRouter = router({
  /**
   * List threads for the current user
   */
  list: protectedProcedure
    .input(
      z.object({
        limit: z.number().int().min(1).max(100).default(50),
        offset: z.number().int().min(0).default(0),
        archived: z.boolean().default(false),
      })
    )
    .query(async ({ ctx, input }) => {
      const results = await ctx.db
        .select()
        .from(threads)
        .where(and(eq(threads.userId, ctx.user.id), eq(threads.archived, input.archived)))
        .orderBy(desc(threads.updatedAt))
        .limit(input.limit)
        .offset(input.offset);

      return results;
    }),

  /**
   * Get a single thread by ID
   */
  get: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const [thread] = await ctx.db
        .select()
        .from(threads)
        .where(and(eq(threads.id, input.id), eq(threads.userId, ctx.user.id)))
        .limit(1);

      return thread ?? null;
    }),

  /**
   * Create a new thread
   */
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().max(500).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [thread] = await ctx.db
        .insert(threads)
        .values({
          userId: ctx.user.id,
          title: input.title,
        })
        .returning();

      return thread;
    }),

  /**
   * Update a thread
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        title: z.string().max(500).optional(),
        pinned: z.boolean().optional(),
        archived: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...updates } = input;
      const [thread] = await ctx.db
        .update(threads)
        .set({
          ...updates,
          updatedAt: new Date(),
        })
        .where(and(eq(threads.id, id), eq(threads.userId, ctx.user.id)))
        .returning();

      return thread ?? null;
    }),

  /**
   * Delete a thread
   */
  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [deleted] = await ctx.db
        .delete(threads)
        .where(and(eq(threads.id, input.id), eq(threads.userId, ctx.user.id)))
        .returning({ id: threads.id });

      return deleted !== undefined;
    }),
});
